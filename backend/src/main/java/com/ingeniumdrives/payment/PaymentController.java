package com.ingeniumdrives.payment;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ingeniumdrives.common.ApiResponse;
import com.ingeniumdrives.common.AppException;
import com.ingeniumdrives.config.AppProperties;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;
import java.util.UUID;

/**
 * Payment gateway abstraction supporting:
 * 1) Razorpay Test Mode / Live REST API (PAYMENT_PROVIDER=razorpay + RAZORPAY_KEY_ID/SECRET)
 * 2) Safe mock mode (PAYMENT_PROVIDER=mock) when keys are blank.
 */
@Slf4j
@RestController
@RequestMapping("/api/v1/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final AppProperties appProperties;
    private final PaymentRepository paymentRepository;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    @GetMapping("/config")
    public ApiResponse<Map<String, Object>> config() {
        boolean configured = !appProperties.getPayment().getRazorpayKeyId().isBlank()
                && !appProperties.getPayment().getRazorpayKeySecret().isBlank();
        return ApiResponse.ok(Map.of(
                "provider", appProperties.getPayment().getProvider(),
                "mockMode", !configured || "mock".equalsIgnoreCase(appProperties.getPayment().getProvider()),
                "razorpayConfigured", configured,
                "razorpayKeyId", configured ? appProperties.getPayment().getRazorpayKeyId() : ""
        ));
    }

    @PostMapping("/create-order")
    public ApiResponse<Map<String, Object>> createOrder(@RequestBody CreateOrderRequest req) {
        if (req.getAmountInr() == null || req.getAmountInr().compareTo(BigDecimal.ZERO) <= 0) {
            throw AppException.badRequest("Amount must be greater than zero");
        }
        long amountPaise = req.getAmountInr().multiply(BigDecimal.valueOf(100)).longValue();
        AppProperties.Payment payCfg = appProperties.getPayment();

        if ("razorpay".equalsIgnoreCase(payCfg.getProvider())
                && !payCfg.getRazorpayKeyId().isBlank()
                && !payCfg.getRazorpayKeySecret().isBlank()) {
            try {
                String auth = Base64.getEncoder().encodeToString(
                        (payCfg.getRazorpayKeyId() + ":" + payCfg.getRazorpayKeySecret()).getBytes(StandardCharsets.UTF_8));
                String body = objectMapper.writeValueAsString(Map.of(
                        "amount", amountPaise,
                        "currency", "INR",
                        "receipt", req.getReceipt() == null ? "rcpt_" + UUID.randomUUID().toString().substring(0, 8) : req.getReceipt()
                ));
                HttpRequest httpReq = HttpRequest.newBuilder()
                        .uri(URI.create("https://api.razorpay.com/v1/orders"))
                        .timeout(Duration.ofSeconds(15))
                        .header("Authorization", "Basic " + auth)
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(body))
                        .build();
                HttpResponse<String> resp = httpClient.send(httpReq, HttpResponse.BodyHandlers.ofString());
                if (resp.statusCode() >= 200 && resp.statusCode() < 300) {
                    JsonNode node = objectMapper.readTree(resp.body());
                    return ApiResponse.ok("Razorpay order created", Map.of(
                            "provider", "razorpay",
                            "orderId", node.path("id").asText(),
                            "amountPaise", amountPaise,
                            "currency", "INR",
                            "keyId", payCfg.getRazorpayKeyId()
                    ));
                }
                log.warn("Razorpay create-order returned HTTP {}", resp.statusCode());
            } catch (Exception ex) {
                log.warn("Razorpay create-order failed ({}) — returning mock order", ex.getMessage());
            }
        }

        return ApiResponse.ok("Mock order created (free dev mode)", Map.of(
                "provider", "mock",
                "orderId", "mock_ord_" + UUID.randomUUID().toString().substring(0, 10),
                "amountPaise", amountPaise,
                "currency", "INR",
                "keyId", ""
        ));
    }

    @PostMapping("/verify")
    public ApiResponse<Map<String, Object>> verify(@RequestBody VerifyRequest req) {
        AppProperties.Payment payCfg = appProperties.getPayment();
        if ("razorpay".equalsIgnoreCase(payCfg.getProvider()) && !payCfg.getRazorpayKeySecret().isBlank()) {
            String payload = req.getRazorpayOrderId() + "|" + req.getRazorpayPaymentId();
            boolean valid = verifyHmacSha256(payload, payCfg.getRazorpayKeySecret(), req.getRazorpaySignature());
            if (!valid) {
                throw AppException.unauthorized("Payment signature verification failed");
            }
            return ApiResponse.ok("Signature verified", Map.of("verified", true, "provider", "razorpay"));
        }
        return ApiResponse.ok("Mock verification passed", Map.of("verified", true, "provider", "mock"));
    }

    @PostMapping("/webhook")
    public ApiResponse<String> webhook(
            @RequestBody String payload,
            @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature
    ) {
        String secret = appProperties.getPayment().getRazorpayWebhookSecret();
        if ("razorpay".equalsIgnoreCase(appProperties.getPayment().getProvider()) && !secret.isBlank()) {
            if (signature == null || !verifyHmacSha256(payload, secret, signature)) {
                throw AppException.unauthorized("Invalid payment webhook signature");
            }
        }
        log.info("Received payment webhook (provider={}, bytes={})",
                appProperties.getPayment().getProvider(), payload.length());
        return ApiResponse.ok("Webhook acknowledged", "OK");
    }

    @GetMapping("/order/{providerOrderId}")
    public ApiResponse<Map<String, Object>> status(@PathVariable String providerOrderId) {
        Payment p = paymentRepository.findByProviderOrderId(providerOrderId)
                .orElseThrow(() -> AppException.notFound("Payment not found"));
        return ApiResponse.ok(Map.of(
                "provider", p.getProvider(),
                "status", p.getStatus(),
                "amount", p.getAmount(),
                "currency", p.getCurrency()
        ));
    }

    private boolean verifyHmacSha256(String payload, String secret, String expectedHex) {
        if (expectedHex == null || expectedHex.isBlank()) return false;
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            String actual = HexFormat.of().formatHex(mac.doFinal(payload.getBytes(StandardCharsets.UTF_8)));
            return java.security.MessageDigest.isEqual(
                    actual.getBytes(StandardCharsets.UTF_8),
                    expectedHex.toLowerCase().getBytes(StandardCharsets.UTF_8));
        } catch (Exception ex) {
            return false;
        }
    }

    @Data
    public static class CreateOrderRequest {
        private BigDecimal amountInr;
        private String receipt;
    }

    @Data
    public static class VerifyRequest {
        private String razorpayOrderId;
        private String razorpayPaymentId;
        private String razorpaySignature;
    }
}

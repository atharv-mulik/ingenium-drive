package com.ingeniumdrives.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ingeniumdrives.common.ApiResponse;
import com.ingeniumdrives.config.AppProperties;
import com.ingeniumdrives.product.ProductDto;
import com.ingeniumdrives.product.ProductService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;

/**
 * Provider-independent AI Product Assistant grounded strictly in our live product database.
 * Supports free-tier Google Gemini API (AI_PROVIDER=gemini + AI_API_KEY) via standard Java HttpClient.
 * Falls back safely to deterministic catalog-grounded responses when no API key is configured.
 */
@Slf4j
@RestController
@RequestMapping("/api/v1/ai")
@RequiredArgsConstructor
public class AiAssistantController {

    private final ProductService productService;
    private final AppProperties appProperties;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    @PostMapping("/chat")
    public ApiResponse<ChatResponse> chat(@Valid @RequestBody ChatRequest req) {
        String prompt = req.getMessage().trim();
        String lower = prompt.toLowerCase();

        String searchKeyword = extractKeyword(lower);
        List<ProductDto.ProductCard> products = productService.searchProducts(
                searchKeyword, null, null, null, null, null, null, null, false, "featured", 0, 3
        ).getContent();
        if (products.isEmpty()) {
            products = productService.getFeaturedProducts().stream().limit(3).toList();
        }

        String configuredProvider = appProperties.getAi().getProvider();
        String apiKey = appProperties.getAi().getApiKey();
        String reply;
        String activeProvider = "mock";

        if ("gemini".equalsIgnoreCase(configuredProvider) && apiKey != null && !apiKey.isBlank()) {
            String geminiReply = callGeminiFreeTier(prompt, products, apiKey);
            if (geminiReply != null) {
                reply = geminiReply;
                activeProvider = "gemini";
            } else {
                reply = buildGroundedReply(lower, products);
            }
        } else {
            reply = buildGroundedReply(lower, products);
        }

        return ApiResponse.ok(ChatResponse.builder()
                .reply(reply)
                .provider(activeProvider)
                .groundedInCatalog(true)
                .relatedProducts(products.stream().map(p -> ProductRef.builder()
                        .name(p.getName())
                        .sku(p.getSku())
                        .slug(p.getSlug())
                        .categoryName(p.getCategoryName())
                        .series(p.getSeries())
                        .build()).toList())
                .build());
    }

    private String callGeminiFreeTier(String userMessage, List<ProductDto.ProductCard> products, String apiKey) {
        try {
            String model = appProperties.getAi().getModel();
            if (model == null || model.isBlank()) model = "gemini-2.0-flash";

            StringBuilder context = new StringBuilder();
            context.append("You are the Ingenium Drives Product Assistant (MIDC Bhosari, Pune, India). ")
                    .append("Answer concisely and professionally. ONLY reference the verified catalogue items below. ")
                    .append("Never fabricate unverified torque, RPM, certifications, or prices. ")
                    .append("Remind users to confirm final engineering sizing via /configurator or /rfq.\n\n")
                    .append("Catalogue context:\n");
            for (ProductDto.ProductCard p : products) {
                context.append("- ").append(p.getName())
                        .append(" | SKU: ").append(p.getSku())
                        .append(" | Category: ").append(p.getCategoryName())
                        .append(p.getSeries() != null ? " | Series: " + p.getSeries() : "")
                        .append(p.getGearRatio() != null ? " | Ratio: " + p.getGearRatio() : "")
                        .append(p.getVoltageV() != null ? " | Voltage: " + p.getVoltageV() : "")
                        .append("\n");
            }
            context.append("\nCustomer question: ").append(userMessage);

            String endpoint = "https://generativelanguage.googleapis.com/v1beta/models/"
                    + model + ":generateContent?key=" + apiKey;

            Map<String, Object> body = Map.of(
                    "contents", List.of(Map.of("parts", List.of(Map.of("text", context.toString()))))
            );
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(endpoint))
                    .timeout(Duration.ofSeconds(20))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                JsonNode root = objectMapper.readTree(response.body());
                JsonNode textNode = root.path("candidates").path(0).path("content").path("parts").path(0).path("text");
                if (!textNode.isMissingNode() && !textNode.asText().isBlank()) {
                    return textNode.asText().trim();
                }
            } else {
                log.warn("Gemini API returned HTTP {} — falling back to grounded catalog reply", response.statusCode());
            }
        } catch (Exception ex) {
            log.warn("Gemini API call failed ({}) — falling back to grounded catalog reply", ex.getMessage());
        }
        return null;
    }

    private String extractKeyword(String lower) {
        if (lower.contains("s38")) return "S38";
        if (lower.contains("s44")) return "S44";
        if (lower.contains("s58")) return "S58";
        if (lower.contains("bldc") || lower.contains("brushless")) return "BLDC";
        if (lower.contains("brushed") || lower.contains("rs775") || lower.contains("johnson")) return "Brushed";
        if (lower.contains("robot") || lower.contains("kit")) return "Robot";
        if (lower.contains("battery")) return "Battery";
        if (lower.contains("esc") || lower.contains("controller")) return "ESC";
        if (lower.contains("flange") || lower.contains("coupling") || lower.contains("accessor")) return "Flange";
        if (lower.contains("gearbox") || lower.contains("planetary")) return "Planetary";
        return "";
    }

    private String buildGroundedReply(String lower, List<ProductDto.ProductCard> products) {
        if (lower.contains("brushed") && lower.contains("brushless")) {
            return "Brushed DC motors (such as RS775/Johnson class used with S38/S44 gearboxes) are simple, lower-cost, and easy to drive directly, while Brushless DC (BLDC) motors require an electronic speed controller (ESC) and generally offer higher efficiency, lower wear, and higher power density for AGVs, AMRs, and continuous-duty builds. Confirm exact voltage and thermal curves with our Pune engineering team via RFQ.";
        }
        if (lower.contains("custom") || lower.contains("rfq") || lower.contains("quote")) {
            return "You can request a custom drive solution or B2B quotation through our Request for Quotation (RFQ) page (/rfq) or submit load, speed, torque, voltage, and mounting constraints in the Smart Drive Configurator (/configurator). Our engineering team in Bhosari, Pune reviews all custom sizing requests.";
        }
        if (lower.contains("torque") || lower.contains("suitable") || lower.contains("which motor")) {
            return "Final motor and gearbox suitability must be verified against your duty cycle, payload, wheel diameter, speed, and mounting envelope. From our catalogue, here are relevant starting points to discuss with our engineering team. You can also submit your requirements via the Smart Drive Configurator (/configurator) or email sales@ingeniumdrives.in.";
        }
        String names = products.stream().map(p -> p.getName() + " (" + p.getSku() + ")")
                .reduce((a, b) -> a + ", " + b).orElse("our planetary gearboxes and motors");
        return "Based on the Ingenium Drives catalogue, relevant options include: " + names
                + ". Note that demonstration pricing/specs should be confirmed on a formal quotation. Use the Smart Drive Configurator (/configurator) or RFQ form (/rfq) for engineering validation.";
    }

    @Data
    public static class ChatRequest {
        @NotBlank private String message;
    }

    @Data @Builder @AllArgsConstructor
    public static class ProductRef {
        private String name;
        private String sku;
        private String slug;
        private String categoryName;
        private String series;
    }

    @Data @Builder @AllArgsConstructor
    public static class ChatResponse {
        private String reply;
        private String provider;
        private boolean groundedInCatalog;
        private List<ProductRef> relatedProducts;
    }
}

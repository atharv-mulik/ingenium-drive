package com.ingeniumdrives.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

@Data
@ConfigurationProperties(prefix = "app")
public class AppProperties {
    private Security security = new Security();
    private Storage storage = new Storage();
    private Email email = new Email();
    private Payment payment = new Payment();
    private Ai ai = new Ai();
    private Company company = new Company();

    @Data
    public static class Security {
        private String jwtSecret;
        private long jwtExpirationMs = 86400000;
        private List<String> corsAllowedOrigins = List.of("http://localhost:5173");
    }

    @Data
    public static class Storage {
        private String provider = "local";
        private String localDir = "./uploads";
        private String supabaseUrl = "";
        private String supabaseKey = "";
        private String supabaseBucket = "ingenium-uploads";
    }

    @Data
    public static class Email {
        private String provider = "mock";
        private String from = "noreply@ingeniumdrives.in";
    }

    @Data
    public static class Payment {
        private String provider = "mock";
        private String razorpayKeyId = "";
        private String razorpayKeySecret = "";
        private String razorpayWebhookSecret = "";
    }

    @Data
    public static class Ai {
        private String provider = "mock";
        private String apiKey = "";
        private String model = "gemini-2.0-flash";
    }

    @Data
    public static class Company {
        private String name = "Ingenium Drives";
        private String salesEmail = "sales@ingeniumdrives.in";
        private String supportEmail = "support@ingeniumdrives.in";
        private String phone = "+91 77700 48249";
        private String address = "";
        private String whatsappNumber = "";
    }
}

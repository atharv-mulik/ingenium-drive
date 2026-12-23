package com.ingeniumdrives.notification;

import com.ingeniumdrives.common.AppException;
import com.ingeniumdrives.config.AppProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.Duration;
import java.util.Set;
import java.util.UUID;

/**
 * Storage abstraction supporting:
 * 1) Supabase Storage free tier (STORAGE_PROVIDER=supabase + SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_STORAGE_BUCKET)
 * 2) Local filesystem fallback (STORAGE_PROVIDER=local) when Supabase credentials are not set.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class FileStorageService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
            "pdf", "png", "jpg", "jpeg", "webp", "step", "stp", "dxf", "dwg", "doc", "docx", "txt"
    );

    private final AppProperties appProperties;
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    public String store(MultipartFile file, String folder) {
        if (file == null || file.isEmpty()) {
            throw AppException.badRequest("Uploaded file is empty");
        }
        String originalName = file.getOriginalFilename() == null ? "file" : file.getOriginalFilename();
        String ext = extractExtension(originalName);
        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw AppException.badRequest("File type ." + ext + " is not permitted");
        }

        String safeFileName = UUID.randomUUID() + "." + ext;
        AppProperties.Storage storage = appProperties.getStorage();

        if ("supabase".equalsIgnoreCase(storage.getProvider())
                && !storage.getSupabaseUrl().isBlank()
                && !storage.getSupabaseKey().isBlank()) {
            String publicUrl = uploadToSupabase(file, folder + "/" + safeFileName, storage);
            if (publicUrl != null) {
                return publicUrl;
            }
        }

        return storeLocally(file, folder, safeFileName);
    }

    private String uploadToSupabase(MultipartFile file, String objectPath, AppProperties.Storage storage) {
        try {
            String baseUrl = storage.getSupabaseUrl().replaceAll("/+$", "");
            String bucket = storage.getSupabaseBucket();
            String uploadUrl = baseUrl + "/storage/v1/object/" + bucket + "/" + objectPath;
            String contentType = file.getContentType() != null ? file.getContentType() : "application/octet-stream";

            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(uploadUrl))
                    .timeout(Duration.ofSeconds(30))
                    .header("Authorization", "Bearer " + storage.getSupabaseKey())
                    .header("apikey", storage.getSupabaseKey())
                    .header("Content-Type", contentType)
                    .header("x-upsert", "true")
                    .POST(HttpRequest.BodyPublishers.ofByteArray(file.getBytes()))
                    .build();

            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() >= 200 && resp.statusCode() < 300) {
                String publicUrl = baseUrl + "/storage/v1/object/public/" + bucket + "/" + objectPath;
                log.info("Uploaded file to Supabase Storage: {}", publicUrl);
                return publicUrl;
            }
            log.warn("Supabase Storage upload returned HTTP {} ({}) — falling back to local storage",
                    resp.statusCode(), resp.body());
        } catch (Exception ex) {
            log.warn("Supabase Storage upload failed ({}) — falling back to local storage", ex.getMessage());
        }
        return null;
    }

    private String storeLocally(MultipartFile file, String folder, String safeFileName) {
        Path dir = Path.of(appProperties.getStorage().getLocalDir(), folder).normalize();
        try {
            Files.createDirectories(dir);
            Path target = dir.resolve(safeFileName);
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            log.info("Stored uploaded file locally at {}", target);
            return "/uploads/" + folder + "/" + safeFileName;
        } catch (IOException ex) {
            throw AppException.badRequest("Failed to store file: " + ex.getMessage());
        }
    }

    private String extractExtension(String filename) {
        int idx = filename.lastIndexOf('.');
        if (idx < 0 || idx == filename.length() - 1) {
            return "";
        }
        return filename.substring(idx + 1).toLowerCase();
    }
}

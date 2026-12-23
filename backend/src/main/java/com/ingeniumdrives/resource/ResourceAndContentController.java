package com.ingeniumdrives.resource;

import com.ingeniumdrives.common.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

interface TechnicalResourceRepository extends JpaRepository<TechnicalResource, Long> {
    List<TechnicalResource> findByPublishedTrueOrderByIdDesc();
}

interface FaqRepository extends JpaRepository<Faq, Long> {
    List<Faq> findByPublishedTrueOrderByDisplayOrderAsc();
}

interface SiteContentRepository extends JpaRepository<SiteContent, Long> {}

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class ResourceAndContentController {

    private final TechnicalResourceRepository resourceRepository;
    private final FaqRepository faqRepository;
    private final SiteContentRepository siteContentRepository;

    @GetMapping("/resources")
    public ApiResponse<List<TechnicalResource>> resources(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String q
    ) {
        List<TechnicalResource> all = resourceRepository.findByPublishedTrueOrderByIdDesc();
        return ApiResponse.ok(all.stream()
                .filter(r -> category == null || category.isBlank() || r.getCategory().equalsIgnoreCase(category))
                .filter(r -> q == null || q.isBlank()
                        || r.getTitle().toLowerCase().contains(q.toLowerCase())
                        || (r.getDescription() != null && r.getDescription().toLowerCase().contains(q.toLowerCase())))
                .toList());
    }

    @GetMapping("/faqs")
    public ApiResponse<List<Faq>> faqs() {
        return ApiResponse.ok(faqRepository.findByPublishedTrueOrderByDisplayOrderAsc());
    }

    @GetMapping("/site-content")
    public ApiResponse<Map<String, SiteContent>> siteContent() {
        return ApiResponse.ok(siteContentRepository.findAll().stream()
                .collect(Collectors.toMap(SiteContent::getContentKey, sc -> sc)));
    }
}

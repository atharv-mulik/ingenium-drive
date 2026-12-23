package com.ingeniumdrives.industry;

import com.ingeniumdrives.common.ApiResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;

import java.util.List;

interface IndustryRepository extends JpaRepository<Industry, Long> {
    List<Industry> findByActiveTrueOrderByDisplayOrderAsc();
}

@RestController
@RequestMapping("/api/v1/industries")
@RequiredArgsConstructor
public class IndustryController {
    private final IndustryRepository industryRepository;

    @GetMapping
    public ApiResponse<List<Industry>> list() {
        return ApiResponse.ok(industryRepository.findByActiveTrueOrderByDisplayOrderAsc());
    }
}

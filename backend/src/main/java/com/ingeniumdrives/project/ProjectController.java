package com.ingeniumdrives.project;

import com.ingeniumdrives.common.ApiResponse;
import com.ingeniumdrives.common.AppException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

interface ProjectRepository extends JpaRepository<Project, Long> {
    List<Project> findByPublishedTrueOrderByDisplayOrderAsc();
    Optional<Project> findBySlug(String slug);
}

@RestController
@RequestMapping("/api/v1/projects")
@RequiredArgsConstructor
public class ProjectController {
    private final ProjectRepository projectRepository;

    @GetMapping
    public ApiResponse<List<Project>> list() {
        return ApiResponse.ok(projectRepository.findByPublishedTrueOrderByDisplayOrderAsc());
    }

    @GetMapping("/{slug}")
    public ApiResponse<Project> detail(@PathVariable String slug) {
        return ApiResponse.ok(projectRepository.findBySlug(slug)
                .orElseThrow(() -> AppException.notFound("Project not found")));
    }
}

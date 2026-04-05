package com.guidegym.controller;

import com.guidegym.dto.response.ApiResponse;
import com.guidegym.dto.response.VideoResponse;
import com.guidegym.security.CustomUserDetails;
import com.guidegym.service.VideoService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/videos")
@RequiredArgsConstructor
@Tag(name = "Videos")
public class VideoController {

    private final VideoService videoService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<VideoResponse>>> getAllVideos() {
        List<VideoResponse> videos = videoService.getAllVideos();
        return ResponseEntity.ok(ApiResponse.success("Videos retrieved successfully", videos));
    }

    @GetMapping("/free")
    public ResponseEntity<ApiResponse<List<VideoResponse>>> getFreeVideos() {
        List<VideoResponse> videos = videoService.getFreeVideos();
        return ResponseEntity.ok(ApiResponse.success("Free videos retrieved successfully", videos));
    }

    @GetMapping("/coach/{coachId}")
    public ResponseEntity<ApiResponse<List<VideoResponse>>> getVideosByCoach(@PathVariable Long coachId) {
        List<VideoResponse> videos = videoService.getVideosByCoachProfileId(coachId);
        return ResponseEntity.ok(ApiResponse.success("Coach videos retrieved successfully", videos));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<VideoResponse>> getVideoById(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id) {
        VideoResponse video = videoService.getVideoById(id, userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success("Video retrieved successfully", video));
    }
}

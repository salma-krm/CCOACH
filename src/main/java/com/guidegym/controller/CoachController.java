package com.guidegym.controller;

import com.guidegym.dto.request.CreateProgramRequest;
import com.guidegym.dto.request.CreateVideoRequest;
import com.guidegym.dto.request.UpdateCoachProfileRequest;
import com.guidegym.dto.request.UpdateVideoRequest;
import com.guidegym.dto.response.*;
import com.guidegym.security.CustomUserDetails;
import com.guidegym.service.CoachService;
import com.guidegym.service.ProgramService;
import com.guidegym.service.VideoService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/coach")
@RequiredArgsConstructor
@Tag(name = "Coach")
public class CoachController {

    private final CoachService coachService;
    private final ProgramService programService;
    private final VideoService videoService;

    // ──────────────── Profile ────────────────

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<CoachProfileResponse>> getProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        CoachProfileResponse profile = coachService.getProfile(userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success("Coach profile retrieved successfully", profile));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<CoachProfileResponse>> updateProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody UpdateCoachProfileRequest request) {
        CoachProfileResponse profile = coachService.updateProfile(userDetails.getUserId(), request);
        return ResponseEntity.ok(ApiResponse.success("Coach profile updated successfully", profile));
    }

    // ──────────────── Clients ────────────────

    @GetMapping("/clients")
    public ResponseEntity<ApiResponse<List<ClientProfileResponse>>> getClients(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        List<ClientProfileResponse> clients = coachService.getClients(userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success("Clients retrieved successfully", clients));
    }

    // ──────────────── Programs ────────────────

    @PostMapping("/programs")
    public ResponseEntity<ApiResponse<ProgramResponse>> createProgram(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody CreateProgramRequest request) {
        ProgramResponse program = programService.createProgram(userDetails.getUserId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Program created successfully", program));
    }

    @GetMapping("/programs")
    public ResponseEntity<ApiResponse<List<ProgramResponse>>> getCoachPrograms(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        List<ProgramResponse> programs = programService.getCoachPrograms(userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success("Programs retrieved successfully", programs));
    }

    @GetMapping("/programs/{id}")
    public ResponseEntity<ApiResponse<ProgramResponse>> getProgramById(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id) {
        ProgramResponse program = programService.getProgramById(id);
        return ResponseEntity.ok(ApiResponse.success("Program retrieved successfully", program));
    }

    @PutMapping("/programs/{id}")
    public ResponseEntity<ApiResponse<ProgramResponse>> updateProgram(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id,
            @Valid @RequestBody CreateProgramRequest request) {
        ProgramResponse program = programService.updateProgram(userDetails.getUserId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("Program updated successfully", program));
    }

    @DeleteMapping("/programs/{id}")
    public ResponseEntity<Void> deleteProgram(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id) {
        programService.deleteProgram(userDetails.getUserId(), id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/programs/{programId}/assign/{clientId}")
    public ResponseEntity<ApiResponse<Void>> assignProgramToClient(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long programId,
            @PathVariable Long clientId) {
        programService.assignProgramToClient(userDetails.getUserId(), clientId, programId);
        return ResponseEntity.ok(ApiResponse.success("Program assigned to client successfully", null));
    }

    // ──────────────── Videos ────────────────

    @PostMapping("/videos")
    public ResponseEntity<ApiResponse<VideoResponse>> createVideo(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody CreateVideoRequest request) {
        VideoResponse video = videoService.createVideo(userDetails.getUserId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Video created successfully", video));
    }

    @GetMapping("/videos")
    public ResponseEntity<ApiResponse<List<VideoResponse>>> getCoachVideos(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        List<VideoResponse> videos = videoService.getCoachVideos(userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success("Videos retrieved successfully", videos));
    }

    @PutMapping("/videos/{id}")
    public ResponseEntity<ApiResponse<VideoResponse>> updateVideo(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id,
            @RequestBody UpdateVideoRequest request) {
        VideoResponse video = videoService.updateVideo(userDetails.getUserId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("Video updated successfully", video));
    }

    @DeleteMapping("/videos/{id}")
    public ResponseEntity<Void> deleteVideo(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id) {
        videoService.deleteVideo(userDetails.getUserId(), id);
        return ResponseEntity.noContent().build();
    }
}

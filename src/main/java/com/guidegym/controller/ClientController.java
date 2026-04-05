package com.guidegym.controller;

import com.guidegym.dto.request.AutoGenerateProgramRequest;
import com.guidegym.dto.request.UpdateClientProfileRequest;
import com.guidegym.dto.response.*;
import com.guidegym.security.CustomUserDetails;
import com.guidegym.service.ClientService;
import com.guidegym.service.ProgramService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/client")
@RequiredArgsConstructor
@Tag(name = "Client")
public class ClientController {

    private final ClientService clientService;
    private final ProgramService programService;

    // ──────────────── Profile ────────────────

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<ClientProfileResponse>> getProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        ClientProfileResponse profile = clientService.getProfile(userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success("Client profile retrieved successfully", profile));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<ClientProfileResponse>> updateProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody UpdateClientProfileRequest request) {
        ClientProfileResponse profile = clientService.updateProfile(userDetails.getUserId(), request);
        return ResponseEntity.ok(ApiResponse.success("Client profile updated successfully", profile));
    }

    // ──────────────── Coaches ────────────────

    @GetMapping("/coaches")
    public ResponseEntity<ApiResponse<List<CoachProfileResponse>>> getAllCoaches() {
        List<CoachProfileResponse> coaches = clientService.getAllCoaches();
        return ResponseEntity.ok(ApiResponse.success("Coaches retrieved successfully", coaches));
    }

    @PostMapping("/coaches/{coachId}/assign")
    public ResponseEntity<ApiResponse<ClientProfileResponse>> assignCoach(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long coachId) {
        ClientProfileResponse profile = clientService.assignCoach(userDetails.getUserId(), coachId);
        return ResponseEntity.ok(ApiResponse.success("Coach assigned successfully", profile));
    }

    @DeleteMapping("/coaches/unassign")
    public ResponseEntity<ApiResponse<ClientProfileResponse>> unassignCoach(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        ClientProfileResponse profile = clientService.unassignCoach(userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success("Coach unassigned successfully", profile));
    }

    // ──────────────── Program ────────────────

    @GetMapping("/program")
    public ResponseEntity<ApiResponse<ProgramResponse>> getAssignedProgram(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        ProgramResponse program = clientService.getAssignedProgram(userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success("Assigned program retrieved successfully", program));
    }

    @PostMapping("/program/auto-generate")
    public ResponseEntity<ApiResponse<ProgramResponse>> autoGenerateProgram(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody(required = false) AutoGenerateProgramRequest request) {
        ProgramResponse program = programService.autoGenerateProgram(userDetails.getUserId(), request);
        return ResponseEntity.ok(ApiResponse.success("Program auto-generated successfully", program));
    }
}

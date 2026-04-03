package com.guidegym.service;

import com.guidegym.dto.request.UpdateCoachProfileRequest;
import com.guidegym.dto.response.ClientProfileResponse;
import com.guidegym.dto.response.CoachProfileResponse;
import com.guidegym.entity.ClientProfile;
import com.guidegym.entity.CoachProfile;
import com.guidegym.entity.User;
import com.guidegym.exception.ResourceNotFoundException;
import com.guidegym.repository.ClientProfileRepository;
import com.guidegym.repository.CoachProfileRepository;
import com.guidegym.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CoachService {

    private final CoachProfileRepository coachProfileRepository;
    private final ClientProfileRepository clientProfileRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public CoachProfileResponse getProfile(Long userId) {
        CoachProfile profile = coachProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Coach profile not found for user id: " + userId));
        return mapToCoachProfileResponse(profile);
    }

    @Transactional
    public CoachProfileResponse updateProfile(Long userId, UpdateCoachProfileRequest req) {
        CoachProfile profile = coachProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Coach profile not found for user id: " + userId));

        User user = profile.getUser();

        if (req.getSpecialization() != null) {
            profile.setSpecialization(req.getSpecialization());
        }
        if (req.getBio() != null) {
            profile.setBio(req.getBio());
        }
        if (req.getYearsOfExperience() != null) {
            profile.setYearsOfExperience(req.getYearsOfExperience());
        }
        if (req.getCertificateUrl() != null) {
            profile.setCertificateUrl(req.getCertificateUrl());
        }
        if (req.getPhoneNumber() != null) {
            user.setPhoneNumber(req.getPhoneNumber());
            userRepository.save(user);
        }

        profile = coachProfileRepository.save(profile);
        return mapToCoachProfileResponse(profile);
    }

    @Transactional(readOnly = true)
    public List<ClientProfileResponse> getClients(Long userId) {
        CoachProfile coach = coachProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Coach profile not found for user id: " + userId));

        List<ClientProfile> clients = clientProfileRepository.findAllByCoachId(coach.getId());
        return clients.stream()
                .map(this::mapToClientProfileResponse)
                .collect(Collectors.toList());
    }

    private CoachProfileResponse mapToCoachProfileResponse(CoachProfile profile) {
        User user = profile.getUser();
        return CoachProfileResponse.builder()
                .id(profile.getId())
                .userId(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .phoneNumber(user.getPhoneNumber())
                .specialization(profile.getSpecialization())
                .bio(profile.getBio())
                .yearsOfExperience(profile.getYearsOfExperience())
                .certificateUrl(profile.getCertificateUrl())
                .profileImageUrl(user.getProfileImageUrl())
                .createdAt(profile.getCreatedAt())
                .build();
    }

    private ClientProfileResponse mapToClientProfileResponse(ClientProfile profile) {
        User user = profile.getUser();
        return ClientProfileResponse.builder()
                .id(profile.getId())
                .userId(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .phoneNumber(user.getPhoneNumber())
                .weight(profile.getWeight())
                .height(profile.getHeight())
                .age(profile.getAge())
                .fitnessGoal(profile.getFitnessGoal() != null ? profile.getFitnessGoal().name() : null)
                .activityLevel(profile.getActivityLevel() != null ? profile.getActivityLevel().name() : null)
                .medicalNotes(profile.getMedicalNotes())
                .coachId(profile.getCoach() != null ? profile.getCoach().getId() : null)
                .coachUserId(profile.getCoach() != null ? profile.getCoach().getUser().getId() : null)
                .coachName(profile.getCoach() != null
                        ? profile.getCoach().getUser().getFirstName() + " " + profile.getCoach().getUser().getLastName()
                        : null)
                .programId(profile.getAssignedProgram() != null ? profile.getAssignedProgram().getId() : null)
                .programName(profile.getAssignedProgram() != null ? profile.getAssignedProgram().getName() : null)
                .createdAt(profile.getCreatedAt())
                .build();
    }
}

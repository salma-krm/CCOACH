package com.guidegym.service;

import com.guidegym.dto.request.UpdateClientProfileRequest;
import com.guidegym.dto.response.ClientProfileResponse;
import com.guidegym.dto.response.CoachProfileResponse;
import com.guidegym.entity.ClientProfile;
import com.guidegym.entity.CoachProfile;
import com.guidegym.entity.User;
import com.guidegym.exception.BadRequestException;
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
public class ClientService {

    private final ClientProfileRepository clientProfileRepository;
    private final CoachProfileRepository coachProfileRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public ClientProfileResponse getProfile(Long userId) {
        ClientProfile profile = clientProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Client profile not found for user id: " + userId));
        return mapToClientProfileResponse(profile);
    }

    @Transactional
    public ClientProfileResponse updateProfile(Long userId, UpdateClientProfileRequest req) {
        ClientProfile profile = clientProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Client profile not found for user id: " + userId));

        User user = profile.getUser();

        if (req.getWeight() != null) {
            profile.setWeight(req.getWeight());
        }
        if (req.getHeight() != null) {
            profile.setHeight(req.getHeight());
        }
        if (req.getAge() != null) {
            profile.setAge(req.getAge());
        }
        if (req.getFitnessGoal() != null) {
            profile.setFitnessGoal(req.getFitnessGoal());
        }
        if (req.getActivityLevel() != null) {
            profile.setActivityLevel(req.getActivityLevel());
        }
        if (req.getMedicalNotes() != null) {
            profile.setMedicalNotes(req.getMedicalNotes());
        }
        if (req.getPhoneNumber() != null) {
            user.setPhoneNumber(req.getPhoneNumber());
            userRepository.save(user);
        }

        profile = clientProfileRepository.save(profile);
        return mapToClientProfileResponse(profile);
    }

    @Transactional(readOnly = true)
    public List<CoachProfileResponse> getAllCoaches() {
        List<CoachProfile> coaches = coachProfileRepository.findAll();
        return coaches.stream()
                .map(this::mapToCoachProfileResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public ClientProfileResponse assignCoach(Long userId, Long coachId) {
        ClientProfile clientProfile = clientProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Client profile not found for user id: " + userId));

        if (clientProfile.getCoach() != null) {
            throw new BadRequestException("Vous devez d'abord vous désabonner de votre coach actuel avant de vous abonner à un autre");
        }

        CoachProfile coachProfile = coachProfileRepository.findById(coachId)
                .orElseThrow(() -> new ResourceNotFoundException("Coach profile not found with id: " + coachId));

        clientProfile.setCoach(coachProfile);
        clientProfile = clientProfileRepository.save(clientProfile);
        return mapToClientProfileResponse(clientProfile);
    }

    @Transactional
    public ClientProfileResponse unassignCoach(Long userId) {
        ClientProfile clientProfile = clientProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Client profile not found for user id: " + userId));

        if (clientProfile.getCoach() == null) {
            throw new BadRequestException("Aucun coach assigné");
        }

        clientProfile.setCoach(null);
        clientProfile = clientProfileRepository.save(clientProfile);
        return mapToClientProfileResponse(clientProfile);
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

    @Transactional(readOnly = true)
    public com.guidegym.dto.response.ProgramResponse getAssignedProgram(Long userId) {
        ClientProfile profile = clientProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Client profile not found for user id: " + userId));
        if (profile.getAssignedProgram() == null) {
            throw new ResourceNotFoundException("No program assigned to this client");
        }
        com.guidegym.entity.Program program = profile.getAssignedProgram();
        return com.guidegym.dto.response.ProgramResponse.builder()
                .id(program.getId())
                .name(program.getName())
                .description(program.getDescription())
                .durationWeeks(program.getDurationWeeks())
                .durationValue(program.getDurationValue())
                .durationUnit(program.getDurationUnit())
                .autoGenerated(program.getAutoGenerated())
                .coachId(program.getCoach().getId())
                .coachName(program.getCoach().getUser().getFirstName() + " " + program.getCoach().getUser().getLastName())
                .days(program.getDays().stream().map(day ->
                        com.guidegym.dto.response.ProgramDayResponse.builder()
                                .id(day.getId())
                                .dayNumber(day.getDayNumber())
                                .name(day.getName())
                                .notes(day.getNotes())
                                .targetCalories(day.getTargetCalories())
                                .targetProteinGrams(day.getTargetProteinGrams())
                                .targetCarbsGrams(day.getTargetCarbsGrams())
                                .targetFatsGrams(day.getTargetFatsGrams())
                                .exercises(day.getExercises().stream().map(ex ->
                                        com.guidegym.dto.response.ExerciseResponse.builder()
                                                .id(ex.getId())
                                                .name(ex.getName())
                                                .setsCount(ex.getSetsCount())
                                                .repsCount(ex.getRepsCount())
                                                .durationSeconds(ex.getDurationSeconds())
                                                .restSeconds(ex.getRestSeconds())
                                                .notes(ex.getNotes())
                                                .orderIndex(ex.getOrderIndex())
                                                .build()).toList())
                                .build()).toList())
                .createdAt(program.getCreatedAt())
                .build();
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
}

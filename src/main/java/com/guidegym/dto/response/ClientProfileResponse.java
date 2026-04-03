package com.guidegym.dto.response;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ClientProfileResponse {

    private Long id;
    private Long userId;
    private String email;
    private String firstName;
    private String lastName;
    private String phoneNumber;
    private Double weight;
    private Double height;
    private Integer age;
    private String fitnessGoal;
    private String activityLevel;
    private String medicalNotes;
    private Long coachId;
    private Long coachUserId;
    private String coachName;
    private Long programId;
    private String programName;
    private LocalDateTime createdAt;
}

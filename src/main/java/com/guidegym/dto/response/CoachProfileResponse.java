package com.guidegym.dto.response;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CoachProfileResponse {

    private Long id;
    private Long userId;
    private String email;
    private String firstName;
    private String lastName;
    private String phoneNumber;
    private String specialization;
    private String bio;
    private Integer yearsOfExperience;
    private String certificateUrl;
    private String profileImageUrl;
    private LocalDateTime createdAt;
}

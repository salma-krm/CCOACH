package com.guidegym.dto.request;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UpdateCoachProfileRequest {

    private String specialization;
    private String bio;
    private Integer yearsOfExperience;
    private String certificateUrl;
    private String phoneNumber;
}

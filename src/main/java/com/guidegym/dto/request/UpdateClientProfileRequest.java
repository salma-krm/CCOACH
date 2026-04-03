package com.guidegym.dto.request;

import com.guidegym.entity.ActivityLevel;
import com.guidegym.entity.FitnessGoal;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UpdateClientProfileRequest {

    private Double weight;
    private Double height;
    private Integer age;
    private FitnessGoal fitnessGoal;
    private ActivityLevel activityLevel;
    private String medicalNotes;
    private String phoneNumber;
}

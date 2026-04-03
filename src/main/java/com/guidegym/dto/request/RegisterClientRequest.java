package com.guidegym.dto.request;

import com.guidegym.entity.ActivityLevel;
import com.guidegym.entity.FitnessGoal;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RegisterClientRequest {

    @Email
    @NotBlank
    private String email;

    @NotBlank
    @Size(min = 6)
    private String password;

    @NotBlank
    private String firstName;

    @NotBlank
    private String lastName;

    private String phoneNumber;

    private Double weight;

    private Double height;

    private Integer age;

    private FitnessGoal fitnessGoal;

    private ActivityLevel activityLevel;

    private String medicalNotes;
}

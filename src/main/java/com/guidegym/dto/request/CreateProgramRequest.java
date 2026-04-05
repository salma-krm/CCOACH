package com.guidegym.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;
import com.guidegym.entity.ProgramDurationUnit;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreateProgramRequest {

    @NotBlank
    private String name;

    private String description;
    @Positive
    private Integer durationValue;
    private ProgramDurationUnit durationUnit;
    private Integer durationWeeks;
    private List<CreateProgramDayRequest> days;
    private Long clientId;
}

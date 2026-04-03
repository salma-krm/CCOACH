package com.guidegym.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreateProgramDayRequest {

    @NotNull
    private Integer dayNumber;

    private String name;
    private String notes;
    private List<CreateExerciseRequest> exercises;
}

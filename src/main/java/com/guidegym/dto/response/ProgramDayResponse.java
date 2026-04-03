package com.guidegym.dto.response;

import lombok.*;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProgramDayResponse {

    private Long id;
    private Integer dayNumber;
    private String name;
    private String notes;
    private Integer targetCalories;
    private Integer targetProteinGrams;
    private Integer targetCarbsGrams;
    private Integer targetFatsGrams;
    private List<ExerciseResponse> exercises;
}

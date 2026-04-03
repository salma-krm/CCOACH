package com.guidegym.dto.response;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExerciseResponse {

    private Long id;
    private String name;
    private Integer setsCount;
    private Integer repsCount;
    private Integer durationSeconds;
    private Integer restSeconds;
    private String notes;
    private Integer orderIndex;
}

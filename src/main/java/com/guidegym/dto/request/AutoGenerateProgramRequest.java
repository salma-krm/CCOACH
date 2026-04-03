package com.guidegym.dto.request;

import com.guidegym.entity.ProgramDurationUnit;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AutoGenerateProgramRequest {

    @Positive
    @Builder.Default
    private Integer durationValue = 1;

    @Builder.Default
    private ProgramDurationUnit durationUnit = ProgramDurationUnit.WEEK;
}

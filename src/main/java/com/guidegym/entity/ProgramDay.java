package com.guidegym.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "program_days")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProgramDay extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "program_id", nullable = false)
    private Program program;

    @Column(name = "day_number", nullable = false)
    private Integer dayNumber;

    private String name;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "target_calories")
    private Integer targetCalories;

    @Column(name = "target_protein_grams")
    private Integer targetProteinGrams;

    @Column(name = "target_carbs_grams")
    private Integer targetCarbsGrams;

    @Column(name = "target_fats_grams")
    private Integer targetFatsGrams;

    @OneToMany(mappedBy = "programDay", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("orderIndex ASC")
    @Builder.Default
    private List<Exercise> exercises = new ArrayList<>();
}

package com.guidegym.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "coach_profiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CoachProfile extends BaseEntity {

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    private String specialization;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(name = "years_of_experience")
    private Integer yearsOfExperience;

    @Column(name = "certificate_url")
    private String certificateUrl;

    @OneToMany(mappedBy = "coach", cascade = CascadeType.ALL)
    @Builder.Default
    private List<Program> programs = new ArrayList<>();

    @OneToMany(mappedBy = "coach", cascade = CascadeType.ALL)
    @Builder.Default
    private List<Video> videos = new ArrayList<>();
}

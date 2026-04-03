package com.guidegym.dto.response;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VideoResponse {

    private Long id;
    private String title;
    private String description;
    private String videoUrl;
    private String thumbnailUrl;
    private String videoType;
    private Long coachId;
    private String coachName;
    private Long categoryId;
    private String categoryName;
    private LocalDateTime createdAt;
}

package com.guidegym.dto.request;

import com.guidegym.entity.VideoType;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UpdateVideoRequest {

    private String title;
    private String description;
    private String videoUrl;
    private String thumbnailUrl;
    private VideoType videoType;
    private Long categoryId;
}

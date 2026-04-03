package com.guidegym.dto.request;

import com.guidegym.entity.VideoType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreateVideoRequest {

    @NotBlank
    private String title;

    private String description;

    @NotBlank
    private String videoUrl;

    private String thumbnailUrl;

    @NotNull
    private VideoType videoType;

    private Long categoryId;
}

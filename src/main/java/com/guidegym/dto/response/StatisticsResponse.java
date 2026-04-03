package com.guidegym.dto.response;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StatisticsResponse {

    private long totalUsers;
    private long totalCoaches;
    private long totalClients;
    private long activeSubscriptions;
    private long totalPrograms;
    private long totalVideos;
    private long totalProducts;
    private long totalMessages;
}

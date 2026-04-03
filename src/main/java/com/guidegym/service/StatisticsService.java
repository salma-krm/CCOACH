package com.guidegym.service;

import com.guidegym.dto.response.StatisticsResponse;
import com.guidegym.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class StatisticsService {

    private final UserRepository userRepository;
    private final CoachProfileRepository coachProfileRepository;
    private final ClientProfileRepository clientProfileRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final ProgramRepository programRepository;
    private final VideoRepository videoRepository;
    private final ProductRepository productRepository;
    private final MessageRepository messageRepository;

    @Transactional(readOnly = true)
    public StatisticsResponse getStatistics() {
        return StatisticsResponse.builder()
                .totalUsers(userRepository.count())
                .totalCoaches(coachProfileRepository.count())
                .totalClients(clientProfileRepository.count())
                .activeSubscriptions(subscriptionRepository.findAll().stream()
                        .filter(s -> s.getActive() && s.getEndDate().isAfter(LocalDateTime.now()))
                        .count())
                .totalPrograms(programRepository.count())
                .totalVideos(videoRepository.count())
                .totalProducts(productRepository.count())
                .totalMessages(messageRepository.count())
                .build();
    }
}

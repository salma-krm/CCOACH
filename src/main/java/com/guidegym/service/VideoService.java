package com.guidegym.service;

import com.guidegym.dto.request.CreateVideoRequest;
import com.guidegym.dto.request.UpdateVideoRequest;
import com.guidegym.dto.response.VideoResponse;
import com.guidegym.entity.*;
import com.guidegym.exception.ForbiddenException;
import com.guidegym.exception.ResourceNotFoundException;
import com.guidegym.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VideoService {

    private final VideoRepository videoRepository;
    private final CoachProfileRepository coachProfileRepository;
    private final CategoryRepository categoryRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final UserRepository userRepository;

    @Transactional
    public VideoResponse createVideo(Long coachUserId, CreateVideoRequest req) {
        CoachProfile coach = coachProfileRepository.findByUserId(coachUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Coach profile not found for user id: " + coachUserId));

        Category category = null;
        if (req.getCategoryId() != null) {
            category = categoryRepository.findById(req.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + req.getCategoryId()));
        }

        Video video = Video.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .videoUrl(req.getVideoUrl())
                .thumbnailUrl(req.getThumbnailUrl())
                .videoType(req.getVideoType())
                .coach(coach)
                .category(category)
                .build();

        video = videoRepository.save(video);
        return mapToVideoResponse(video);
    }

    @Transactional(readOnly = true)
    public List<VideoResponse> getCoachVideos(Long coachUserId) {
        CoachProfile coach = coachProfileRepository.findByUserId(coachUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Coach profile not found for user id: " + coachUserId));

        List<Video> videos = videoRepository.findAllByCoachId(coach.getId());
        return videos.stream()
                .map(this::mapToVideoResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<VideoResponse> getVideosByCoachProfileId(Long coachProfileId) {
        List<Video> videos = videoRepository.findAllByCoachId(coachProfileId);
        return videos.stream()
                .map(this::mapToVideoResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<VideoResponse> getAllVideos() {
        List<Video> videos = videoRepository.findAll();
        return videos.stream()
                .map(this::mapToVideoResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<VideoResponse> getFreeVideos() {
        List<Video> videos = videoRepository.findAllByVideoType(VideoType.FREE);
        return videos.stream()
                .map(this::mapToVideoResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public VideoResponse getVideoById(Long videoId, Long userId) {
        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new ResourceNotFoundException("Video not found with id: " + videoId));

        if (video.getVideoType() == VideoType.PREMIUM && userId != null) {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

            if (user.getRole() != Role.COACH && user.getRole() != Role.ADMIN) {
                boolean hasSubscription = subscriptionRepository
                        .findByClientIdAndActiveTrueAndEndDateAfter(userId, LocalDateTime.now())
                        .isPresent();

                if (!hasSubscription) {
                    throw new ForbiddenException("Premium video access requires an active subscription");
                }
            }
        }

        return mapToVideoResponse(video);
    }

    @Transactional
    public VideoResponse updateVideo(Long coachUserId, Long videoId, UpdateVideoRequest req) {
        CoachProfile coach = coachProfileRepository.findByUserId(coachUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Coach profile not found for user id: " + coachUserId));

        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new ResourceNotFoundException("Video not found with id: " + videoId));

        if (!video.getCoach().getId().equals(coach.getId())) {
            throw new ForbiddenException("You do not have permission to update this video");
        }

        if (req.getTitle() != null) video.setTitle(req.getTitle());
        if (req.getDescription() != null) video.setDescription(req.getDescription());
        if (req.getVideoUrl() != null) video.setVideoUrl(req.getVideoUrl());
        if (req.getThumbnailUrl() != null) video.setThumbnailUrl(req.getThumbnailUrl());
        if (req.getVideoType() != null) video.setVideoType(req.getVideoType());
        if (req.getCategoryId() != null) {
            Category category = categoryRepository.findById(req.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + req.getCategoryId()));
            video.setCategory(category);
        }

        video = videoRepository.save(video);
        return mapToVideoResponse(video);
    }

    @Transactional
    public void deleteVideo(Long coachUserId, Long videoId) {
        CoachProfile coach = coachProfileRepository.findByUserId(coachUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Coach profile not found for user id: " + coachUserId));

        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new ResourceNotFoundException("Video not found with id: " + videoId));

        if (!video.getCoach().getId().equals(coach.getId())) {
            throw new ForbiddenException("You do not have permission to delete this video");
        }

        videoRepository.delete(video);
    }

    private VideoResponse mapToVideoResponse(Video video) {
        User coachUser = video.getCoach().getUser();
        return VideoResponse.builder()
                .id(video.getId())
                .title(video.getTitle())
                .description(video.getDescription())
                .videoUrl(video.getVideoUrl())
                .thumbnailUrl(video.getThumbnailUrl())
                .videoType(video.getVideoType().name())
                .coachId(video.getCoach().getId())
                .coachName(coachUser.getFirstName() + " " + coachUser.getLastName())
                .categoryId(video.getCategory() != null ? video.getCategory().getId() : null)
                .categoryName(video.getCategory() != null ? video.getCategory().getName() : null)
                .createdAt(video.getCreatedAt())
                .build();
    }
}

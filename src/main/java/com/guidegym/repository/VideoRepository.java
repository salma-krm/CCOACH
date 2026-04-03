package com.guidegym.repository;

import com.guidegym.entity.Video;
import com.guidegym.entity.VideoType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VideoRepository extends JpaRepository<Video, Long> {

    List<Video> findAllByCoachId(Long coachId);

    List<Video> findAllByVideoType(VideoType videoType);

    List<Video> findAllByCategoryId(Long categoryId);

    Optional<Video> findByIdAndCoachId(Long id, Long coachId);
}

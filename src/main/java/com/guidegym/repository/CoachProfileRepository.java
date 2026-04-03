package com.guidegym.repository;

import com.guidegym.entity.CoachProfile;
import com.guidegym.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CoachProfileRepository extends JpaRepository<CoachProfile, Long> {

    Optional<CoachProfile> findByUserId(Long userId);

    Optional<CoachProfile> findByUser(User user);
}

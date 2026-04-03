package com.guidegym.repository;

import com.guidegym.entity.ClientProfile;
import com.guidegym.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClientProfileRepository extends JpaRepository<ClientProfile, Long> {

    Optional<ClientProfile> findByUserId(Long userId);

    Optional<ClientProfile> findByUser(User user);

    List<ClientProfile> findAllByCoachId(Long coachId);

    long countByCoachId(Long coachId);
}

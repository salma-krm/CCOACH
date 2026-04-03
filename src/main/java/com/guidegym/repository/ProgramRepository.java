package com.guidegym.repository;

import com.guidegym.entity.Program;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProgramRepository extends JpaRepository<Program, Long> {

    List<Program> findAllByCoachId(Long coachId);

    Optional<Program> findByIdAndCoachId(Long id, Long coachId);
}

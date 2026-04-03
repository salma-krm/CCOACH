package com.guidegym.repository;

import com.guidegym.entity.ProgramDay;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProgramDayRepository extends JpaRepository<ProgramDay, Long> {

    List<ProgramDay> findAllByProgramId(Long programId);
}

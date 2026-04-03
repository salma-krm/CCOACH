package com.guidegym.repository;

import com.guidegym.entity.Refund;
import com.guidegym.entity.RefundStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RefundRepository extends JpaRepository<Refund, Long> {

    List<Refund> findAllByOrderId(Long orderId);

    List<Refund> findAllByStatus(RefundStatus status);
}
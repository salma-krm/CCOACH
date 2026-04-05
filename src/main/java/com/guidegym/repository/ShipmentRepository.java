package com.guidegym.repository;

import com.guidegym.entity.Shipment;
import com.guidegym.entity.ShipmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ShipmentRepository extends JpaRepository<Shipment, Long> {

    Optional<Shipment> findByOrderId(Long orderId);

    List<Shipment> findAllByStatus(ShipmentStatus status);

    @Query("SELECT s FROM Shipment s JOIN FETCH s.order o JOIN FETCH o.user ORDER BY s.createdAt DESC")
    List<Shipment> findAllWithOrderAndUser();

    @Query("SELECT s FROM Shipment s JOIN FETCH s.order o JOIN FETCH o.user WHERE s.id = :id")
    Optional<Shipment> findByIdWithOrderAndUser(Long id);

    @Query("SELECT s FROM Shipment s JOIN FETCH s.order o JOIN FETCH o.user WHERE o.id = :orderId")
    Optional<Shipment> findByOrderIdWithOrderAndUser(Long orderId);
}

package com.guidegym.entity;

import java.util.EnumSet;
import java.util.Set;

public enum ShipmentStatus {
    PREPARING,
    SHIPPED,
    IN_TRANSIT,
    DELIVERED,
    LOST,
    RETURNED;

    public Set<ShipmentStatus> allowedTransitions() {
        return switch (this) {
            case PREPARING -> EnumSet.of(SHIPPED, RETURNED);
            case SHIPPED -> EnumSet.of(IN_TRANSIT, DELIVERED, LOST, RETURNED);
            case IN_TRANSIT -> EnumSet.of(DELIVERED, LOST, RETURNED);
            case DELIVERED, LOST, RETURNED -> EnumSet.noneOf(ShipmentStatus.class);
        };
    }

    public boolean canTransitionTo(ShipmentStatus target) {
        return allowedTransitions().contains(target);
    }
}

package com.shopproject.billing;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface DeliveryAddressRepository extends JpaRepository<DeliveryAddressEntity, UUID> {

    @Override
    Optional<DeliveryAddressEntity> findById(UUID uuid);
}

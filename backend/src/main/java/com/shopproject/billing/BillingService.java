package com.shopproject.billing;

import com.shopproject.billing.dto.DeliveryAddressRequest;
import com.shopproject.exception.UnauthorizedException;
import com.shopproject.user.model.User;
import com.shopproject.user.service.AuthService;
import jakarta.validation.constraints.NotNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class BillingService {

    private final DeliveryAddressRepository deliveryAddressRepository;


    private final AuthService authService;


    public BillingService(DeliveryAddressRepository deliveryAddressRepository,
                          AuthService authService)
    {
        this.deliveryAddressRepository = deliveryAddressRepository;
        this.authService = authService;
    }


    public List<DeliveryAddressEntity> findAllByUserId(String authHeader)
    {
        User user = authorizeUser(authHeader);

        List<DeliveryAddressEntity> entities = new ArrayList<>();

        for (DeliveryAddressEntity entity : this.deliveryAddressRepository.findAll())
        {
            if (entity.getUserId().compareTo(user.id()) == 0)
            {
                entities.add(entity);
            }
        }

        return entities;
    }


    @NotNull
    private User authorizeUser(String authHeader)
    {
        User user = this.authService.getCurrentUser(authHeader);

        if (user == null)
        {
            throw new UnauthorizedException("No permission.");
        }
        else
        {
            return user;
        }
    }

    @Transactional
    public DeliveryAddressEntity createDeliveryAddress(String authHeader, DeliveryAddressRequest request) {
        User user = authService.getCurrentUser(authHeader);

        DeliveryAddressEntity newAddress = new DeliveryAddressEntity(
                request.firstName(),
                request.lastName(),
                request.streetHouseNumber(),
                request.postalCode(),
                request.country(),
                user.id()
        );

        return deliveryAddressRepository.save(newAddress);
    }
}

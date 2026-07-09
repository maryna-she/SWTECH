package com.shopproject.billing;

import com.shopproject.billing.dto.DeliveryAddressRequest;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.springframework.http.HttpHeaders;
import java.util.List;

@RestController
@RequestMapping("/api/billing")
public class BillingController
{
    private final BillingService billingService;


    public BillingController(BillingService billingService)
    {
        this.billingService = billingService;
    }


    @Operation(summary = "Alle ")
    @GetMapping("/addresses")
    public List<DeliveryAddressEntity> findAllDeliveryAddresses(@RequestHeader(HttpHeaders.AUTHORIZATION) String authorizationHeader)
    {
        return this.billingService.findAllByUserId(authorizationHeader);
    }

    @Operation(summary = "Eine neue Lieferadresse für den angemeldeten Benutzer erstellen")
    @PostMapping("/addresses")
    public ResponseEntity<DeliveryAddressEntity> createDeliveryAddress(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authHeader,
            @RequestBody DeliveryAddressRequest request) {

        DeliveryAddressEntity createdAddress = billingService.createDeliveryAddress(authHeader, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdAddress);
    }
}

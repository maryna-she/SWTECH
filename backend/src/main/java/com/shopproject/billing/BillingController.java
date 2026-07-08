package com.shopproject.billing;

import io.swagger.v3.oas.annotations.Operation;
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
}

package com.shopproject.billing.dto;

public record DeliveryAddressRequest(
        String firstName,
        String lastName,
        String streetHouseNumber,
        String postalCode,
        String country
) {}

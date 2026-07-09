package com.shopproject.billing.dto;

public record PaymentRequest(
        String cardNumber,
        String cvv,
        String expirationDate
) {}

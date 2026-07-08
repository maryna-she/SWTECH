package com.shopproject.billing.dto;

import java.util.UUID;

public record SetAddressRequest(
        UUID deliveryAddressId
) {}


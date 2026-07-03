package com.shopproject.user.dto;

public record UpdateProfileRequest(
        String firstName,
        String secondName,
        String email
) {
}

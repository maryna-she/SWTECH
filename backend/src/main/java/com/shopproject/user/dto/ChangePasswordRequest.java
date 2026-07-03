package com.shopproject.user.dto;

public record ChangePasswordRequest(
        String currentPassword,
        String newPassword
) {
}

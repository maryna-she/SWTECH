/**
 * @file UserService.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.user.service;

import com.shopproject.exception.*;
import com.shopproject.security.crypto.PasswordEncoder;
import com.shopproject.user.UserMapper;
import com.shopproject.user.UserRepository;
import com.shopproject.user.dto.ChangePasswordRequest;
import com.shopproject.user.dto.DeleteRequest;
import com.shopproject.user.dto.RegisterRequest;
import com.shopproject.user.dto.UpdateProfileRequest;
import com.shopproject.user.model.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class UserService {
    private static final Logger log = LoggerFactory.getLogger(UserService.class);

    private final UserRepository repository;
    private final UserMapper mapper;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository repository, UserMapper mapper, PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.mapper = mapper;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public User registerCustomer(RegisterRequest request) {
        log.info("Attempting to register new customer with email: {}", request.email());

        if (repository.existsByEmail(request.email())) {
            log.warn("Registration failed. Email already in use: {}", request.email());
            throw new ResourceAlreadyExistsException("Email already in use: " + request.email());
        }

        String hashed = passwordEncoder.encode(request.password());
        UserEntity entity = new UserEntity(
                null,
                request.firstName(),
                request.lastName(),
                request.email(),
                hashed,
                UserRole.CUSTOMER,
                false
        );

        UserEntity savedEntity = repository.save(entity);
        log.info("Successfully registered user with id: {}", savedEntity.getId());
        return mapper.toDomain(savedEntity);
    }

    @Transactional
    public User updateProfile(UUID userId, UpdateProfileRequest request) {
        log.info("Attempting to update profile for user with id: {}", userId);

        UserEntity user = repository.findByIdAndIsDeletedFalse(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String email = request.email();
        if (email != null && !email.isBlank() && !email.equalsIgnoreCase(user.getEmail())) {
            if (repository.existsByEmail(email)) {
                log.warn("Profile update failed. Email already in use: {}", email);
                throw new ResourceAlreadyExistsException("Email already in use: " + email);
            }
            user.setEmail(email);
        }

        if (request.firstName() != null && !request.firstName().isBlank()) {
            user.setFirstName(request.firstName());
        }
        if (request.secondName() != null && !request.secondName().isBlank()) {
            user.setLastName(request.secondName());
        }

        UserEntity saved = repository.save(user);
        log.info("Successfully updated profile for user with id: {}", userId);
        return mapper.toDomain(saved);
    }

    @Transactional
    public User updateAvatar(UUID userId, String avatarUrl) {
        UserEntity user = repository.findByIdAndIsDeletedFalse(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Leerer Wert entfernt das Foto.
        user.setAvatarUrl(avatarUrl == null || avatarUrl.isBlank() ? null : avatarUrl);
        return mapper.toDomain(repository.save(user));
    }

    @Transactional
    public void changePassword(UUID userId, ChangePasswordRequest request) {
        log.info("Attempting to change password for user with id: {}", userId);

        UserEntity user = repository.findByIdAndIsDeletedFalse(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHashed())) {
            log.warn("Password change failed. Invalid current password for user id: {}", userId);
            throw new UnauthorizedException("Current password is incorrect");
        }

        if (request.newPassword() == null || request.newPassword().isBlank()) {
            throw new IllegalArgumentException("New password must not be empty");
        }

        user.setPasswordHashed(passwordEncoder.encode(request.newPassword()));
        repository.save(user);
        log.info("Successfully changed password for user with id: {}", userId);
    }

    @Transactional
    public User createAdminIfNotExists(String email, String password) {
        if (repository.existsByEmail(email)) {
            UserEntity existingAdmin = repository.findByEmailAndIsDeletedFalse(email)
                    .orElseThrow(() -> new ResourceNotFoundException("Admin user not found"));

            return mapper.toDomain(existingAdmin);
        }

        String hashed = passwordEncoder.encode(password);

        UserEntity entity = new UserEntity(
                null,
                "Admin",
                "User",
                email,
                hashed,
                UserRole.ADMIN,
                false
        );

        UserEntity savedEntity = repository.save(entity);

        return mapper.toDomain(savedEntity);
    }

    @Transactional
    public void deleteAccount(UUID userId, DeleteRequest request) {
        log.info("Attempting to soft-delete user with id: {}", userId);

        UserEntity user = repository.findByIdAndIsDeletedFalse(userId)
                .orElseThrow(() -> {
                    log.warn("Deletion failed. User not found for id: {}", userId);
                    return new ResourceNotFoundException("User not found");
                });

        if (!passwordEncoder.matches(request.password(), user.getPasswordHashed())) {
            log.warn("Deletion failed. Invalid password provided for user id: {}", userId);
            throw new UnauthorizedException("Invalid password for deletion");
        }

        user.setDeleted(true);
        repository.save(user);
        log.info("Successfully soft-deleted user with id: {}", userId);
    }
}

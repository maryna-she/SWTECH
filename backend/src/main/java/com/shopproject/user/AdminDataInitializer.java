package com.shopproject.user;

import com.shopproject.user.service.UserService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class AdminDataInitializer implements CommandLineRunner {

    private final UserService userService;

    public AdminDataInitializer(UserService userService) {
        this.userService = userService;
    }

    @Override
    public void run(String... args) {
        userService.createAdminIfNotExists("admin@test.de", "admin123");
    }
}
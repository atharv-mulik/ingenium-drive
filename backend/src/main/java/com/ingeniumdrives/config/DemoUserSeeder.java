package com.ingeniumdrives.config;

import com.ingeniumdrives.user.Role;
import com.ingeniumdrives.user.RoleRepository;
import com.ingeniumdrives.user.User;
import com.ingeniumdrives.user.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Set;

/**
 * Seeds clearly labelled demonstration accounts on startup if missing.
 * Replace or remove these accounts before deploying to production.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DemoUserSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedIfAbsent("admin@ingeniumdrives.in", "Admin@12345", "Platform Administrator (Demo)",
                "+91 77700 48249", "Ingenium Drives", "SUPER_ADMIN", "ADMIN");
        seedIfAbsent("sales@ingeniumdrives.in", "Sales@12345", "Sales Engineering (Demo)",
                "+91 77700 48249", "Ingenium Drives", "SALES");
        seedIfAbsent("customer@example.com", "Customer@12345", "Demo Customer",
                "+91 90000 00000", "Demo Robotics Pvt Ltd", "CUSTOMER");
    }

    private void seedIfAbsent(String email, String rawPassword, String fullName,
                              String phone, String company, String... roleNames) {
        if (userRepository.existsByEmailIgnoreCase(email)) {
            return;
        }
        Set<Role> roles = new java.util.HashSet<>();
        for (String roleName : roleNames) {
            roleRepository.findByName(roleName).ifPresent(roles::add);
        }
        if (roles.isEmpty()) {
            return;
        }
        User user = User.builder()
                .email(email)
                .passwordHash(passwordEncoder.encode(rawPassword))
                .fullName(fullName)
                .phone(phone)
                .companyName(company)
                .active(true)
                .roles(roles)
                .build();
        userRepository.save(user);
        log.info("Seeded demo account: {} with roles {}", email, roleNames);
    }
}

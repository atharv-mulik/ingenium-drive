package com.ingeniumdrives.user;

import com.ingeniumdrives.common.AppException;
import com.ingeniumdrives.notification.EmailService;
import com.ingeniumdrives.security.CustomUserDetailsService;
import com.ingeniumdrives.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final CustomUserDetailsService userDetailsService;
    private final JwtService jwtService;
    private final EmailService emailService;

    @Transactional
    public AuthDto.AuthResponse register(AuthDto.RegisterRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.getEmail())) {
            throw AppException.conflict("An account with this email already exists");
        }

        Role customerRole = roleRepository.findByName("CUSTOMER")
                .orElseThrow(() -> AppException.badRequest("CUSTOMER role is not configured"));

        User user = User.builder()
                .email(request.getEmail().trim().toLowerCase())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName().trim())
                .phone(request.getPhone())
                .companyName(request.getCompanyName())
                .active(true)
                .roles(Set.of(customerRole))
                .build();

        User saved = userRepository.save(user);
        emailService.sendEmail(saved.getEmail(), "Welcome to Ingenium Drives",
                "Hello " + saved.getFullName() + ", your Ingenium Drives account is ready.");

        UserDetails details = userDetailsService.loadUserByUsername(saved.getEmail());
        String token = jwtService.generateToken(details);
        return AuthDto.AuthResponse.builder()
                .accessToken(token)
                .tokenType("Bearer")
                .user(toSummary(saved))
                .build();
    }

    public AuthDto.AuthResponse login(AuthDto.LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail().trim().toLowerCase(), request.getPassword()));

        User user = userRepository.findByEmailIgnoreCase(request.getEmail())
                .orElseThrow(() -> AppException.unauthorized("Invalid email or password"));
        if (!user.isActive()) {
            throw AppException.forbidden("Your account has been deactivated");
        }

        UserDetails details = userDetailsService.loadUserByUsername(user.getEmail());
        String token = jwtService.generateToken(details);
        return AuthDto.AuthResponse.builder()
                .accessToken(token)
                .tokenType("Bearer")
                .user(toSummary(user))
                .build();
    }

    public User getCurrentUser(String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> AppException.notFound("User not found"));
    }

    @Transactional
    public AuthDto.UserSummary updateProfile(String email, AuthDto.UpdateProfileRequest request) {
        User user = getCurrentUser(email);
        user.setFullName(request.getFullName().trim());
        user.setPhone(request.getPhone());
        user.setCompanyName(request.getCompanyName());
        return toSummary(userRepository.save(user));
    }

    public static AuthDto.UserSummary toSummary(User user) {
        return AuthDto.UserSummary.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .companyName(user.getCompanyName())
                .active(user.isActive())
                .roles(user.getRoles().stream().map(Role::getName).collect(Collectors.toSet()))
                .build();
    }
}

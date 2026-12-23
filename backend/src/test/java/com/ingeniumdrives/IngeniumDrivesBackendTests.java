package com.ingeniumdrives;

import com.ingeniumdrives.user.Role;
import com.ingeniumdrives.user.RoleRepository;
import com.ingeniumdrives.user.User;
import com.ingeniumdrives.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Set;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class IngeniumDrivesBackendTests {

    @Autowired private MockMvc mockMvc;
    @Autowired private RoleRepository roleRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @BeforeEach
    void setupRoles() {
        for (String r : new String[]{"CUSTOMER", "SALES", "ADMIN", "SUPER_ADMIN"}) {
            roleRepository.findByName(r).orElseGet(() -> roleRepository.save(Role.builder().name(r).build()));
        }
    }

    @Test
    void healthEndpointIsPublic() throws Exception {
        mockMvc.perform(get("/actuator/health"))
                .andExpect(status().isOk());
    }

    @Test
    void publicCatalogEndpointsReturn200() throws Exception {
        mockMvc.perform(get("/api/v1/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        mockMvc.perform(get("/api/v1/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        mockMvc.perform(get("/api/v1/projects"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/industries"))
                .andExpect(status().isOk());
    }

    @Test
    void adminEndpointRejectsUnauthenticatedAccess() throws Exception {
        mockMvc.perform(get("/api/v1/admin/analytics/dashboard"))
                .andExpect(status().isForbidden());
    }

    @Test
    void registerAndLoginFlowWorks() throws Exception {
        String email = "testbuyer@example.com";
        userRepository.findByEmailIgnoreCase(email).ifPresent(userRepository::delete);

        String registerPayload = """
                {
                  "fullName": "Test Buyer",
                  "email": "testbuyer@example.com",
                  "password": "StrongPassword123!",
                  "companyName": "Test Robotics"
                }
                """;

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.accessToken").isNotEmpty());

        String loginPayload = """
                {
                  "email": "testbuyer@example.com",
                  "password": "StrongPassword123!"
                }
                """;

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.accessToken").isNotEmpty());
    }

    @Test
    void aiAssistantRespondsWithCatalogGrounding() throws Exception {
        mockMvc.perform(post("/api/v1/ai/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"What is the difference between brushed and brushless motors?\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.groundedInCatalog").value(true));
    }

    @Test
    void rfqSubmissionValidationRejectsBlankFields() throws Exception {
        mockMvc.perform(post("/api/v1/rfqs")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));
    }
}

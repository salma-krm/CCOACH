package com.guidegym.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.guidegym.dto.request.LoginRequest;
import com.guidegym.dto.request.RegisterCoachRequest;
import com.guidegym.dto.response.AuthResponse;
import com.guidegym.service.AuthService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private AuthService authService;

    @Test
    void registerCoach_success() throws Exception {
        RegisterCoachRequest request = new RegisterCoachRequest();
        request.setEmail("coach@test.com");
        request.setPassword("password123");
        request.setFirstName("John");
        request.setLastName("Doe");

        AuthResponse authResponse = AuthResponse.builder()
                .accessToken("token")
                .refreshToken("refresh")
                .email("coach@test.com")
                .firstName("John")
                .lastName("Doe")
                .role("COACH")
                .build();

        when(authService.registerCoach(any())).thenReturn(authResponse);

        mockMvc.perform(post("/api/auth/register/coach")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.email").value("coach@test.com"))
                .andExpect(jsonPath("$.data.role").value("COACH"));
    }

    @Test
    void login_validationError() throws Exception {
        LoginRequest request = new LoginRequest();
        request.setEmail("invalid-email");
        request.setPassword("12345");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void protectedEndpoint_returns401() throws Exception {
        mockMvc.perform(post("/api/admin/users")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isUnauthorized());
    }
}

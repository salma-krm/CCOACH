package com.guidegym.security;

import com.guidegym.entity.Role;
import com.guidegym.entity.User;
import com.guidegym.entity.UserStatus;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.*;

class JwtServiceTest {

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "secretKey",
                "YWJjZGVmZ2hpamtsbW5vcHFyc3R1dnd4eXoxMjM0NTY3ODkwYWJjZGVmZ2hpamtsbW5vcA==");
        ReflectionTestUtils.setField(jwtService, "accessTokenExpiration", 900000L);
        ReflectionTestUtils.setField(jwtService, "refreshTokenExpiration", 604800000L);
    }

    @Test
    void generateAndValidateAccessToken() {
        User user = User.builder()
                .email("test@test.com")
                .password("pass")
                .firstName("Test")
                .lastName("User")
                .role(Role.CLIENT)
                .status(UserStatus.ACTIVE)
                .build();
        user.setId(1L);

        CustomUserDetails userDetails = new CustomUserDetails(user);
        String token = jwtService.generateAccessToken(userDetails);

        assertThat(token).isNotBlank();
        assertThat(jwtService.extractUsername(token)).isEqualTo("test@test.com");
        assertThat(jwtService.isTokenValid(token, userDetails)).isTrue();
    }

    @Test
    void generateRefreshToken() {
        User user = User.builder()
                .email("test@test.com")
                .password("pass")
                .firstName("Test")
                .lastName("User")
                .role(Role.COACH)
                .status(UserStatus.ACTIVE)
                .build();
        user.setId(1L);

        CustomUserDetails userDetails = new CustomUserDetails(user);
        String token = jwtService.generateRefreshToken(userDetails);

        assertThat(token).isNotBlank();
        assertThat(jwtService.extractUsername(token)).isEqualTo("test@test.com");
    }

    @Test
    void invalidToken_throwsException() {
        assertThatThrownBy(() -> jwtService.extractUsername("invalid.token.here"))
                .isInstanceOf(Exception.class);
    }
}

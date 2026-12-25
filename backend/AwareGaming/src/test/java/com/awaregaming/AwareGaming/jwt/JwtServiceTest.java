package com.awaregaming.AwareGaming.jwt;

import com.awaregaming.AwareGaming.model.User;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.security.SignatureException;
import org.junit.jupiter.api.Test;

import java.time.Duration;
import java.util.Base64;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    private static final Duration TWO_HOURS = Duration.ofHours(2);
    private final User user = User.builder().email("ana@awaregaming.test").build();

    @Test
    void readsTheEmailFromItsOwnToken() {
        JwtService service = new JwtService(secret('a', 32), TWO_HOURS);

        assertThat(service.getEmailFromToken(service.getToken(user))).isEqualTo("ana@awaregaming.test");
    }

    @Test
    void rejectsATokenSignedWithAnotherSecret() {
        String foreign = new JwtService(secret('b', 32), TWO_HOURS).getToken(user);
        JwtService service = new JwtService(secret('a', 32), TWO_HOURS);

        assertThatThrownBy(() -> service.getEmailFromToken(foreign)).isInstanceOf(SignatureException.class);
    }

    @Test
    void rejectsAnExpiredToken() {
        JwtService service = new JwtService(secret('a', 32), Duration.ofMinutes(-1));
        String expired = service.getToken(user);

        assertThatThrownBy(() -> service.getEmailFromToken(expired)).isInstanceOf(ExpiredJwtException.class);
    }

    @Test
    void refusesToStartWithAShortSecret() {
        assertThatThrownBy(() -> new JwtService(secret('a', 16), TWO_HOURS))
                .isInstanceOf(IllegalStateException.class).hasMessageContaining("JWT_SECRET");
    }

    @Test
    void refusesToStartWithoutASecret() {
        assertThatThrownBy(() -> new JwtService("", TWO_HOURS))
                .isInstanceOf(IllegalStateException.class).hasMessageContaining("JWT_SECRET");
    }

    private static String secret(char letter, int bytes) {
        return Base64.getEncoder().encodeToString(String.valueOf(letter).repeat(bytes).getBytes());
    }
}

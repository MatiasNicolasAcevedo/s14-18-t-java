package com.awaregaming.AwareGaming.auth;

import com.awaregaming.AwareGaming.exceptions.RegistrationException;
import com.awaregaming.AwareGaming.jwt.JwtService;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.repository.IUserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private IUserRepository userRepository;
    @Mock
    private JwtService jwtService;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private AuthenticationManager authenticationManager;
    @InjectMocks
    private AuthService authService;

    @Test
    void register_exactly18_savesAndReturnsToken() {
        when(jwtService.getToken(any(User.class))).thenReturn("token");

        AuthResponse response = authService.register(request(18));

        assertThat(response.getToken()).isEqualTo("token");
        verify(userRepository).save(any(User.class));
    }

    @Test
    void register_underage_throwsWithoutSaving() {
        assertThatThrownBy(() -> authService.register(request(17))).isInstanceOf(RegistrationException.class);

        verify(userRepository, never()).save(any());
    }

    private static RegisterRequest request(int age) {
        return RegisterRequest.builder().firstName("Ana").lastName("Prueba").email("ana@awaregaming.test")
                .password("Clave-de-prueba-1").dni("1").age(age).build();
    }
}

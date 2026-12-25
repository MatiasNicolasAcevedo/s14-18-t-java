package com.awaregaming.AwareGaming.auth;

import com.awaregaming.AwareGaming.exceptions.ApiException;
import com.awaregaming.AwareGaming.jwt.JwtService;
import com.awaregaming.AwareGaming.model.Enum.Role;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.repository.IUserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.UUID;


@Service
public class AuthService {

    private static final int MIN_AGE = 18;
    private static final int INITIAL_CREDITS = 1000;

    private final IUserRepository userRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    /** De nadie: para comparar cuando el email no existe. */
    private final String unknownUserHash;

    public AuthService(IUserRepository userRepository, JwtService jwtService, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
        this.unknownUserHash = passwordEncoder.encode(UUID.randomUUID().toString());
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.email().strip()).orElse(null);
        if (user == null) {
            // Mismo trabajo que con una cuenta real: el tiempo de respuesta no revela qué emails existen
            passwordEncoder.matches(request.password(), unknownUserHash);
            throw badCredentials();
        }
        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw badCredentials();
        }
        if (!user.isActive()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "ACCOUNT_DISABLED", "La cuenta está desactivada. Escribinos a soporte");
        }
        return new AuthResponse(jwtService.getToken(user));
    }

    public AuthResponse register(RegisterRequest request) {
        if (request.age() < MIN_AGE) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "UNDERAGE", "Eres menor de edad, no puedes ingresar");
        }
        String email = request.email().strip();
        String dni = request.dni().strip();
        if (userRepository.existsByEmail(email)) {
            throw ApiException.conflict("EMAIL_TAKEN", "Ya existe un usuario con ese email");
        }
        if (userRepository.existsByDni(dni)) {
            throw ApiException.conflict("DNI_TAKEN", "Ya existe un usuario con ese dni");
        }
        User user = userRepository.save(User.builder()
                .firstName(request.firstName().strip())
                .lastName(request.lastName().strip())
                .email(email)
                .dni(dni)
                .password(passwordEncoder.encode(request.password()))
                .age(request.age())
                .credits(INITIAL_CREDITS)
                .role(Role.USER)
                .isActive(true)
                .build());
        return new AuthResponse(jwtService.getToken(user));
    }

    private static ApiException badCredentials() {
        return new ApiException(HttpStatus.UNAUTHORIZED, "BAD_CREDENTIALS", "El email o la contraseña no son correctos");
    }
}

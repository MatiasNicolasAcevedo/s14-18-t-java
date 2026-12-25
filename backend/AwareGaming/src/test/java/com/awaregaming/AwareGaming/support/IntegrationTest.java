package com.awaregaming.AwareGaming.support;

import com.awaregaming.AwareGaming.jwt.JwtService;
import com.awaregaming.AwareGaming.model.Enum.Role;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.support.PlayTestConfig.TestClock;
import com.awaregaming.AwareGaming.support.PlayTestConfig.TestLuck;
import com.awaregaming.AwareGaming.repository.IUserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Import;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.postgresql.PostgreSQLContainer;

import java.util.concurrent.atomic.AtomicInteger;

/**
 * App completa contra PostgreSQL real. Todas las clases comparten contexto y base,
 * así que cada test crea sus propios usuarios con {@link #newUser()}.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Import(PlayTestConfig.class)
public abstract class IntegrationTest {

    protected static final String PASSWORD = "Clave-de-prueba-1";

    @ServiceConnection
    static final PostgreSQLContainer POSTGRES = new PostgreSQLContainer("postgres:16-alpine");

    private static final AtomicInteger SEQUENCE = new AtomicInteger();
    private static String hash;

    static {
        POSTGRES.start();
    }

    /** Ningún test manda mails de verdad. */
    @MockitoBean
    protected JavaMailSender mailSender;
    @Autowired
    protected TestClock clock;
    @Autowired
    protected TestLuck luck;
    @Autowired
    protected MockMvc mvc;
    @Autowired
    protected IUserRepository users;
    @Autowired
    private PasswordEncoder passwordEncoder;
    @Autowired
    private JwtService jwtService;

    @BeforeEach
    void realTimeAndLuck() {
        clock.reset();
        luck.reset();
    }

    protected User newUser() {
        return newUser(Role.USER);
    }

    protected User newUser(Role role) {
        int n = SEQUENCE.incrementAndGet();
        return users.save(User.builder()
                .firstName("Test").lastName("Nº" + n)
                .email("test" + n + "@awaregaming.test")
                .password(passwordHash())
                .dni("T" + n).age(30).credits(1000).role(role).isActive(true)
                .build());
    }

    /** BCrypt es lento a propósito: una sola vez para todos los usuarios de prueba. */
    private String passwordHash() {
        if (hash == null) {
            hash = passwordEncoder.encode(PASSWORD);
        }
        return hash;
    }

    protected String bearer(User user) {
        return "Bearer " + jwtService.getToken(user);
    }

    protected User reload(User user) {
        return users.findById(user.getIdUser()).orElseThrow();
    }
}

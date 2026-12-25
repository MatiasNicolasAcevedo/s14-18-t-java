package com.awaregaming.AwareGaming.service;

import com.awaregaming.AwareGaming.dto.UserResponseDto;
import com.awaregaming.AwareGaming.dto.UserUpdateRequest;
import com.awaregaming.AwareGaming.exceptions.ApiException;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.repository.IUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;


@Service
@EnableScheduling
@RequiredArgsConstructor
public class UserService {

    private static final int DAILY_CREDITS = 100;

    private final IUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public List<UserResponseDto> getAll() {
        return userRepository.findAll().stream().map(UserResponseDto::new).toList();
    }

    public UserResponseDto get(int id) {
        return new UserResponseDto(find(id));
    }

    @Transactional
    public UserResponseDto update(int id, UserUpdateRequest request) {
        User user = find(id);
        if (request.firstName() != null) {
            user.setFirstName(request.firstName().strip());
        }
        if (request.lastName() != null) {
            user.setLastName(request.lastName().strip());
        }
        if (request.dni() != null && !request.dni().strip().equals(user.getDni())) {
            String dni = request.dni().strip();
            if (userRepository.existsByDni(dni)) {
                throw ApiException.conflict("DNI_TAKEN", "Ya existe un usuario con ese dni");
            }
            user.setDni(dni);
        }
        if (request.password() != null) {
            if (request.currentPassword() == null || !passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
                throw ApiException.badRequest("La contraseña actual no es correcta");
            }
            user.setPassword(passwordEncoder.encode(request.password()));
        }
        return new UserResponseDto(user);
    }

    /** Desactiva la cuenta; los datos quedan. */
    @Transactional
    public void deactivate(int id) {
        find(id).setActive(false);
    }

    @Transactional
    public UserResponseDto addCredits(int id, int amount) {
        User user = userRepository.findByIdForUpdate(id).orElseThrow(UserService::notFound);
        user.setCredits(user.getCredits() + amount);
        return new UserResponseDto(user);
    }

    @Transactional
    @Scheduled(cron = "0 0 0 * * *", zone = "America/Argentina/Buenos_Aires")
    public void rechargeCredits() {
        userRepository.addCreditsToEveryone(DAILY_CREDITS);
    }

    private User find(int id) {
        return userRepository.findById(id).orElseThrow(UserService::notFound);
    }

    private static ApiException notFound() {
        return ApiException.notFound("No encontramos a ese usuario");
    }
}

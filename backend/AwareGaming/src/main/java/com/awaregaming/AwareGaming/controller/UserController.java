package com.awaregaming.AwareGaming.controller;

import com.awaregaming.AwareGaming.dto.UserResponseDto;
import com.awaregaming.AwareGaming.dto.UserUpdateRequest;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.service.UserService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;
import java.util.Map;


@RestController
@RequestMapping("v1/api/user")
@RequiredArgsConstructor
public class UserController {

    private static final String SELF_OR_ADMIN = "hasRole('ADMIN') or #id == principal.idUser";

    private final UserService userService;

    @GetMapping
    public UserResponseDto getCurrentUser(@AuthenticationPrincipal User user) {
        return new UserResponseDto(user);
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public List<UserResponseDto> getAllUsers() {
        return userService.getAll();
    }

    @GetMapping("/{id}")
    @PreAuthorize(SELF_OR_ADMIN)
    public UserResponseDto getUser(@PathVariable int id) {
        return userService.get(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize(SELF_OR_ADMIN)
    public Map<String, Object> updateUser(@PathVariable int id, @Valid @RequestBody UserUpdateRequest request) {
        return Map.of("message", "User updated successfully", "data", userService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize(SELF_OR_ADMIN)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteUser(@PathVariable int id) {
        userService.deactivate(id);
    }

    @PostMapping("/credits-by-id")
    @PreAuthorize("hasRole('ADMIN')")
    public UserResponseDto addCreditsToUserById(@RequestParam int id, @RequestParam @Min(1) @Max(10_000) int amount) {
        return userService.addCredits(id, amount);
    }
}

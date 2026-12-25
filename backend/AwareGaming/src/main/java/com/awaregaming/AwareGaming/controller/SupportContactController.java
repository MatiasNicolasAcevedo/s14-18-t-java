package com.awaregaming.AwareGaming.controller;

import com.awaregaming.AwareGaming.dto.SupportContactRequestDto;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.service.SupportContactService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;


@RestController
@RequestMapping("v1/api/support")
@RequiredArgsConstructor
public class SupportContactController {

    private final SupportContactService supportContactService;

    @PostMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void sendMessageToSupport(@Valid @RequestBody SupportContactRequestDto request, @AuthenticationPrincipal User user) {
        supportContactService.send(request, user);
    }
}

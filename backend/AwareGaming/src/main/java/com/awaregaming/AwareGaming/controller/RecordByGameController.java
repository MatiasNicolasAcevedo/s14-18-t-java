package com.awaregaming.AwareGaming.controller;

import com.awaregaming.AwareGaming.dto.RecordByGameResponseDTO;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.service.RecordByGameService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;


@RestController
@RequestMapping("v1/api/record-game")
@RequiredArgsConstructor
public class RecordByGameController {

    private final RecordByGameService recordByGameService;

    @GetMapping
    public List<RecordByGameResponseDTO> getUserRecords(@AuthenticationPrincipal User user) {
        return recordByGameService.getUserRecords(user);
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public List<RecordByGameResponseDTO> getAllRecords() {
        return recordByGameService.getAllRecords();
    }
}

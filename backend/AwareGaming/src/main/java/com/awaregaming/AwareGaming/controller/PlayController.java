package com.awaregaming.AwareGaming.controller;

import com.awaregaming.AwareGaming.dto.*;
import com.awaregaming.AwareGaming.exceptions.ApiException;
import com.awaregaming.AwareGaming.games.GameType;
import com.awaregaming.AwareGaming.games.Odds;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.service.PlayLimitsService;
import com.awaregaming.AwareGaming.service.PlayService;
import com.awaregaming.AwareGaming.service.StatsService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hibernate.validator.constraints.Range;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/** Jugar y cuidarse: cada persona ve y cambia solo lo suyo. */
@RestController
@RequestMapping("v1/api")
@RequiredArgsConstructor
public class PlayController {

    private final PlayService playService;
    private final PlayLimitsService limitsService;
    private final StatsService statsService;

    @PostMapping("/game/play-roulette")
    public RouletteBetResponseDto playRoulette(@Valid @RequestBody RouletteBetRequestDto request, @AuthenticationPrincipal User user) {
        return playService.playRoulette(request, user.getIdUser());
    }

    @PostMapping("/game/play-dice")
    public DiceBetResponseDto playDice(@Valid @RequestBody DiceBetRequestDto request, @AuthenticationPrincipal User user) {
        return playService.playDice(request, user.getIdUser());
    }

    @PostMapping("/game/play-slot")
    public SlotBetResponseDto playSlot(@Valid @RequestBody SlotBetRequestDto request, @AuthenticationPrincipal User user) {
        return playService.playSlot(request, user.getIdUser());
    }

    @GetMapping("/game/odds")
    public Map<GameType, List<Odds>> odds() {
        return playService.odds();
    }

    @GetMapping("/plays")
    public PlayPageResponse history(@RequestParam(defaultValue = "0") @Range(min = 0, max = 10_000) int page, @AuthenticationPrincipal User user) {
        return playService.history(user.getIdUser(), page);
    }

    @GetMapping("/stats")
    public StatsResponse stats(@RequestParam(defaultValue = "7") int days, @AuthenticationPrincipal User user) {
        if (days != 7 && days != 30) {
            throw ApiException.badRequest("Elegí 7 o 30 días");
        }
        return statsService.get(user.getIdUser(), days);
    }

    @GetMapping("/limits")
    public LimitsResponse limits(@AuthenticationPrincipal User user) {
        return limitsService.get(user.getIdUser());
    }

    @PutMapping("/limits")
    public LimitsResponse changeLimits(@Valid @RequestBody LimitsRequest request, @AuthenticationPrincipal User user) {
        return limitsService.change(user.getIdUser(), request);
    }

    @PostMapping("/limits/break")
    public LimitsResponse takeBreak(@Valid @RequestBody BreakRequest request, @AuthenticationPrincipal User user) {
        return limitsService.takeBreak(user.getIdUser(), request.days());
    }
}

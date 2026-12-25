package com.awaregaming.AwareGaming.dto;

import com.awaregaming.AwareGaming.games.GameType;
import com.awaregaming.AwareGaming.model.Play;
import org.springframework.data.domain.Page;

import java.time.Instant;
import java.util.List;

public record PlayPageResponse(List<Item> plays, int page, int totalPages) {

    /** @param playedAt {@code null} en las jugadas de 2024 */
    public record Item(long id, GameType game, String bet, String outcome, int amount, int payout, Instant playedAt) {
    }

    public PlayPageResponse(Page<Play> page) {
        this(page.map(play -> new Item(play.getId(), play.getGame(), play.getBet(), play.getOutcome(),
                play.getAmount(), play.getPayout(), play.getPlayedAt())).getContent(), page.getNumber(), page.getTotalPages());
    }
}

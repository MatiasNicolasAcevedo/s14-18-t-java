package com.awaregaming.AwareGaming.model;

import com.awaregaming.AwareGaming.games.GameType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;

/** Una jugada. No se modifica. */
@Entity
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Play {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Enumerated(EnumType.STRING)
    private GameType game;

    private String bet;

    private String outcome;

    private int amount;

    /** Lo cobrado, con la apuesta incluida. */
    private int payout;

    /** Lo que se cobraría en promedio. {@code null} en las jugadas de 2024. */
    private Double expectedPayout;

    /** {@code null} en las jugadas de 2024. */
    private Instant playedAt;
}

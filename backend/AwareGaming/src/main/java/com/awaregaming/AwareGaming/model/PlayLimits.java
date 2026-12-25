package com.awaregaming.AwareGaming.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Duration;
import java.time.Instant;

/** Los límites que una persona se pone para jugar, y su pausa si está en una. */
@Entity
@Getter
@NoArgsConstructor
public class PlayLimits {

    /** Subir un límite espera un día, para que nadie lo suba en caliente. */
    static final Duration RAISE_DELAY = Duration.ofHours(24);

    @Id
    private int userId;

    @Embedded
    @AttributeOverride(name = "value", column = @Column(name = "daily_loss"))
    @AttributeOverride(name = "next", column = @Column(name = "daily_loss_next"))
    @AttributeOverride(name = "nextAt", column = @Column(name = "daily_loss_next_at"))
    private Limit dailyLoss = new Limit(200);

    @Embedded
    @AttributeOverride(name = "value", column = @Column(name = "max_bet"))
    @AttributeOverride(name = "next", column = @Column(name = "max_bet_next"))
    @AttributeOverride(name = "nextAt", column = @Column(name = "max_bet_next_at"))
    private Limit maxBet = new Limit(50);

    @Embedded
    @AttributeOverride(name = "value", column = @Column(name = "session_minutes"))
    @AttributeOverride(name = "next", column = @Column(name = "session_minutes_next"))
    @AttributeOverride(name = "nextAt", column = @Column(name = "session_minutes_next_at"))
    private Limit sessionMinutes = new Limit(30);

    @Setter
    private Instant breakUntil;

    public PlayLimits(int userId) {
        this.userId = userId;
    }

    public boolean isOnBreak(Instant now) {
        return breakUntil != null && now.isBefore(breakUntil);
    }

    /** Un límite y, si se pidió subirlo, el valor que viene y desde cuándo. */
    @Embeddable
    @Getter
    @NoArgsConstructor
    public static class Limit {

        private int value;
        private Integer next;
        private Instant nextAt;

        Limit(int value) {
            this.value = value;
        }

        public int at(Instant now) {
            return next != null && !now.isBefore(nextAt) ? next : value;
        }

        /** Bajar rige ya; subir, en un día. El pedido nuevo reemplaza al que estaba en espera. */
        public void change(int wanted, Instant now) {
            value = at(now);
            next = null;
            nextAt = null;
            if (wanted > value) {
                next = wanted;
                nextAt = now.plus(RAISE_DELAY);
            } else {
                value = wanted;
            }
        }
    }
}

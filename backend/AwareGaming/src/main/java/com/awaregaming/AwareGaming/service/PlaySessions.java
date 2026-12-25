package com.awaregaming.AwareGaming.service;

import com.awaregaming.AwareGaming.model.Play;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/** Una sesión son las jugadas separadas por menos de 15 minutos. */
final class PlaySessions {

    static final Duration REST = Duration.ofMinutes(15);

    private PlaySessions() {
    }

    record Session(Instant start, Instant end, List<Play> plays) {

        /** Minutos empezados: una sola jugada cuenta uno. */
        int minutes() {
            return (int) Duration.between(start, end).toMinutes() + 1;
        }

        boolean isOpen(Instant now) {
            return now.isBefore(end.plus(REST));
        }
    }

    /** @param plays con fecha y de la más vieja a la más nueva */
    static List<Session> split(List<Play> plays) {
        List<Session> sessions = new ArrayList<>();
        List<Play> current = new ArrayList<>();
        for (Play play : plays) {
            if (!current.isEmpty() && !play.getPlayedAt().isBefore(current.getLast().getPlayedAt().plus(REST))) {
                sessions.add(session(current));
                current = new ArrayList<>();
            }
            current.add(play);
        }
        if (!current.isEmpty()) {
            sessions.add(session(current));
        }
        return sessions;
    }

    private static Session session(List<Play> plays) {
        return new Session(plays.getFirst().getPlayedAt(), plays.getLast().getPlayedAt(), plays);
    }
}

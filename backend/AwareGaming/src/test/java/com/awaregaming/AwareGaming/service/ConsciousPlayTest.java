package com.awaregaming.AwareGaming.service;

import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.support.IntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.time.Duration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Reglas de docs/specs/conscious-play.md, con la hora y el azar elegidos. */
class ConsciousPlayTest extends IntegrationTest {

    private static final int WIN = 2;
    private static final int LOSE = 1;

    private User user;

    @BeforeEach
    void noonInBuenosAires() {
        clock.set("2027-03-10T15:00:00Z");
        user = newUser();
    }

    @Test
    void defaults_arePublishedBeforeAnyPlay() throws Exception {
        limits().andExpect(jsonPath("$.dailyLoss.value").value(200))
                .andExpect(jsonPath("$.maxBet.value").value(50))
                .andExpect(jsonPath("$.sessionMinutes.value").value(30))
                .andExpect(jsonPath("$.lostToday").value(0))
                .andExpect(jsonPath("$.sessionPlayed").value(0));
    }

    @Test
    void betAboveTheLimit_isRejected() throws Exception {
        bet(51, LOSE).andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("BET_ABOVE_LIMIT"));
        bet(50, LOSE).andExpect(status().isOk());

        assertThat(reload(user).getCredits()).isEqualTo(950);
    }

    @Test
    void dailyLoss_rejectsABetThatCouldGoOverAndOpensAgainAtMidnight() throws Exception {
        change("{\"dailyLoss\":100}").andExpect(status().isOk());
        bet(50, LOSE).andExpect(status().isOk());
        bet(20, WIN).andExpect(status().isOk());
        bet(50, LOSE).andExpect(status().isOk());
        limits().andExpect(jsonPath("$.lostToday").value(80));

        bet(21, WIN).andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("DAILY_LOSS_LIMIT"))
                .andExpect(jsonPath("$.detail").value("Hoy podés arriesgar hasta 20 créditos más"))
                .andExpect(jsonPath("$.availableAt").value("2027-03-11T03:00:00Z"));
        bet(20, LOSE).andExpect(status().isOk());

        clock.set("2027-03-11T02:59:59Z");
        bet(1, WIN).andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("DAILY_LOSS_LIMIT"));
        clock.set("2027-03-11T03:00:00Z");
        bet(1, WIN).andExpect(status().isOk());
    }

    @Test
    void sessionLimit_asksForFifteenMinutesOfRest() throws Exception {
        change("{\"sessionMinutes\":20}").andExpect(status().isOk());
        bet(1, WIN).andExpect(status().isOk());
        clock.advance(Duration.ofMinutes(14));
        bet(1, WIN).andExpect(status().isOk());
        clock.advance(Duration.ofMinutes(6));

        bet(1, WIN).andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("SESSION_LIMIT"))
                .andExpect(jsonPath("$.availableAt").value("2027-03-10T15:29:00Z"));
        limits().andExpect(jsonPath("$.sessionPlayed").value(20))
                .andExpect(jsonPath("$.restUntil").value("2027-03-10T15:29:00Z"));

        clock.set("2027-03-10T15:29:00Z");
        bet(1, WIN).andExpect(status().isOk());
        limits().andExpect(jsonPath("$.sessionPlayed").value(0)).andExpect(jsonPath("$.restUntil").isEmpty());
    }

    @Test
    void aFifteenMinuteGap_startsANewSession() throws Exception {
        change("{\"sessionMinutes\":20}").andExpect(status().isOk());
        for (int i = 0; i < 4; i++) {
            bet(1, WIN).andExpect(status().isOk());
            clock.advance(Duration.ofMinutes(15));
        }
    }

    @Test
    void insufficientCredits_isRejectedWithoutPlaying() throws Exception {
        user.setCredits(5);
        users.save(user);

        bet(6, WIN).andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("INSUFFICIENT_CREDITS"))
                .andExpect(jsonPath("$.availableAt").doesNotExist());

        assertThat(reload(user).getCredits()).isEqualTo(5);
        send(get("/v1/api/plays")).andExpect(jsonPath("$.plays").isEmpty());
    }

    @Test
    void aBreak_stopsTheThreeGamesAndNothingElse() throws Exception {
        takeBreak(1).andExpect(status().isOk()).andExpect(jsonPath("$.breakUntil").value("2027-03-11T15:00:00Z"));

        for (String[] game : new String[][]{
                {"roulette", "{\"betTypeRoulette\":\"EVEN\",\"betAmount\":1}"},
                {"dice", "{\"betType\":\"TOTAL\",\"betAmount\":1,\"betDice1\":7}"},
                {"slot", "{\"betAmount\":1}"}}) {
            send(post("/v1/api/game/play-" + game[0]), game[1]).andExpect(status().isConflict())
                    .andExpect(jsonPath("$.code").value("ON_BREAK"))
                    .andExpect(jsonPath("$.availableAt").value("2027-03-11T15:00:00Z"));
        }
        for (String path : new String[]{"stats", "plays", "limits", "posts/get"}) {
            send(get("/v1/api/" + path)).andExpect(status().isOk());
        }

        clock.set("2027-03-11T15:00:00Z");
        bet(1, WIN).andExpect(status().isOk());
        limits().andExpect(jsonPath("$.breakUntil").isEmpty());
    }

    @Test
    void aBreak_canGrowButNotShrink() throws Exception {
        takeBreak(7).andExpect(status().isOk());

        takeBreak(1).andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("ON_BREAK"));
        limits().andExpect(jsonPath("$.breakUntil").value("2027-03-17T15:00:00Z"));
        takeBreak(30).andExpect(status().isOk()).andExpect(jsonPath("$.breakUntil").value("2027-04-09T15:00:00Z"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"{}", "{\"days\":2}", "{\"days\":-1}", "{\"days\":1.5}"})
    void invalidBreak_answers400(String body) throws Exception {
        send(post("/v1/api/limits/break"), body).andExpect(status().isBadRequest());
    }

    @Test
    void raisingALimit_waitsADayAndLoweringIsImmediate() throws Exception {
        change("{\"maxBet\":100,\"dailyLoss\":50}").andExpect(status().isOk())
                .andExpect(jsonPath("$.maxBet.value").value(50))
                .andExpect(jsonPath("$.maxBet.next").value(100))
                .andExpect(jsonPath("$.maxBet.nextAt").value("2027-03-11T15:00:00Z"))
                .andExpect(jsonPath("$.dailyLoss.value").value(50))
                .andExpect(jsonPath("$.dailyLoss.next").isEmpty())
                .andExpect(jsonPath("$.sessionMinutes.value").value(30));

        clock.set("2027-03-11T14:59:59Z");
        limits().andExpect(jsonPath("$.maxBet.value").value(50));
        clock.set("2027-03-11T15:00:00Z");
        limits().andExpect(jsonPath("$.maxBet.value").value(100)).andExpect(jsonPath("$.maxBet.next").isEmpty());
    }

    @Test
    void aNewRequest_replacesTheOneWaiting() throws Exception {
        change("{\"maxBet\":100}");
        clock.advance(Duration.ofHours(20));

        change("{\"maxBet\":80}").andExpect(jsonPath("$.maxBet.nextAt").value("2027-03-12T11:00:00Z"));
        change("{\"maxBet\":40}").andExpect(jsonPath("$.maxBet.value").value(40)).andExpect(jsonPath("$.maxBet.next").isEmpty());

        clock.advance(Duration.ofDays(3));
        limits().andExpect(jsonPath("$.maxBet.value").value(40));
    }

    @ParameterizedTest
    @ValueSource(strings = {"{\"maxBet\":0}", "{\"maxBet\":101}", "{\"dailyLoss\":9}", "{\"dailyLoss\":1001}",
            "{\"sessionMinutes\":4}", "{\"sessionMinutes\":121}", "{\"maxBet\":1.9}"})
    void limitsOutOfRange_answer400(String body) throws Exception {
        change(body).andExpect(status().isBadRequest());
        limits().andExpect(jsonPath("$.maxBet.value").value(50)).andExpect(jsonPath("$.maxBet.next").isEmpty());
    }

    @Test
    void diceAndSlot_payByTheirTables() throws Exception {
        luck.willBe(2, 3);
        send(post("/v1/api/game/play-dice"), "{\"betType\":\"TOTAL\",\"betAmount\":10,\"betDice1\":7}")
                .andExpect(jsonPath("$.result").value("WIN"))
                .andExpect(jsonPath("$.dice1").value(3)).andExpect(jsonPath("$.dice2").value(4))
                .andExpect(jsonPath("$.winningAmount").value(50))
                .andExpect(jsonPath("$.newCredit").value(1040));
        luck.willBe(1, 1);
        send(post("/v1/api/game/play-dice"), "{\"betType\":\"INDIVIDUAL\",\"betAmount\":1,\"betDice1\":2,\"betDice2\":2}")
                .andExpect(jsonPath("$.newCredit").value(1074));
        luck.willBe(0, 0, 0);
        send(post("/v1/api/game/play-slot"), "{\"betAmount\":2}")
                .andExpect(jsonPath("$.reels[0]").value("W"))
                .andExpect(jsonPath("$.winningAmount").value(300))
                .andExpect(jsonPath("$.newCredit").value(1372));
        luck.willBe(0, 0, 9);
        send(post("/v1/api/game/play-slot"), "{\"betAmount\":2}")
                .andExpect(jsonPath("$.result").value("LOSE"))
                .andExpect(jsonPath("$.newCredit").value(1370));

        send(get("/v1/api/plays"))
                .andExpect(jsonPath("$.plays.length()").value(4))
                .andExpect(jsonPath("$.plays[0].game").value("SLOT"))
                .andExpect(jsonPath("$.plays[0].outcome").value("W-W-HEART"))
                .andExpect(jsonPath("$.plays[3].bet").value("TOTAL:7"));
    }

    @Test
    void aFractionalBet_isNotRoundedDown() throws Exception {
        send(post("/v1/api/game/play-slot"), "{\"betAmount\":1.9}").andExpect(status().isBadRequest());
    }

    @Test
    void odds_coverTheThreeGames() throws Exception {
        send(get("/v1/api/game/odds"))
                .andExpect(jsonPath("$.ROULETTE.length()").value(13))
                .andExpect(jsonPath("$.DICE.length()").value(12))
                .andExpect(jsonPath("$.SLOT[0].lossPer100").value(8.4));
    }

    @Test
    void stats_compareWhatHappenedWithWhatWasExpected() throws Exception {
        clock.set("2027-03-04T02:59:00Z"); // 3 de marzo a la noche: queda fuera de los 7 días
        bet(50, LOSE);
        clock.set("2027-03-09T15:00:00Z");
        bet(10, WIN);
        clock.advance(Duration.ofMinutes(5));
        bet(30, LOSE);
        clock.set("2027-03-10T15:00:00Z");
        luck.willBe(0, 1, 9);
        send(post("/v1/api/game/play-slot"), "{\"betAmount\":10}").andExpect(status().isOk());

        send(get("/v1/api/stats?days=7")).andExpect(status().isOk())
                .andExpect(jsonPath("$.total.plays").value(3))
                .andExpect(jsonPath("$.total.wagered").value(50))
                .andExpect(jsonPath("$.total.paid").value(20))
                .andExpect(jsonPath("$.total.net").value(-30))
                .andExpect(jsonPath("$.total.expectedNet").value(-1.9))
                .andExpect(jsonPath("$.total.minutes").value(7))
                .andExpect(jsonPath("$.days.length()").value(7))
                .andExpect(jsonPath("$.days[0].date").value("2027-03-04"))
                .andExpect(jsonPath("$.days[5].totals.net").value(-20))
                .andExpect(jsonPath("$.days[5].totals.minutes").value(6))
                .andExpect(jsonPath("$.games[0].game").value("ROULETTE"))
                .andExpect(jsonPath("$.games[0].totals.wagered").value(40))
                .andExpect(jsonPath("$.games[2].totals.net").value(-10));
        send(get("/v1/api/stats?days=30")).andExpect(jsonPath("$.total.plays").value(4))
                .andExpect(jsonPath("$.days.length()").value(30));
        send(get("/v1/api/stats?days=8")).andExpect(status().isBadRequest());
    }

    @ParameterizedTest
    @ValueSource(strings = {"-1", "200000000", "x"})
    void impossiblePage_answers400(String page) throws Exception {
        send(get("/v1/api/plays?page=" + page)).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_REQUEST"));
    }

    @Test
    void everythingIsPersonal() throws Exception {
        bet(10, LOSE);
        takeBreak(1);

        user = newUser();
        limits().andExpect(jsonPath("$.lostToday").value(0)).andExpect(jsonPath("$.breakUntil").isEmpty());
        send(get("/v1/api/plays")).andExpect(jsonPath("$.plays").isEmpty());
        send(get("/v1/api/stats")).andExpect(jsonPath("$.total.plays").value(0));
    }

    /** Apuesta a par: con {@code WIN} sale el 2 y cobra el doble. */
    private ResultActions bet(int amount, int landed) throws Exception {
        luck.reset();
        luck.willBe(landed);
        return send(post("/v1/api/game/play-roulette"), "{\"betTypeRoulette\":\"EVEN\",\"betAmount\":%d}".formatted(amount));
    }

    private ResultActions limits() throws Exception {
        return send(get("/v1/api/limits")).andExpect(status().isOk());
    }

    private ResultActions change(String body) throws Exception {
        return send(put("/v1/api/limits"), body);
    }

    private ResultActions takeBreak(int days) throws Exception {
        return send(post("/v1/api/limits/break"), "{\"days\":%d}".formatted(days));
    }

    private ResultActions send(MockHttpServletRequestBuilder request, String body) throws Exception {
        return send(request.contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private ResultActions send(MockHttpServletRequestBuilder request) throws Exception {
        return mvc.perform(request.header("Authorization", bearer(user)));
    }
}

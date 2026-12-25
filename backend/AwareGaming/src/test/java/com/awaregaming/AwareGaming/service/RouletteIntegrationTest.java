package com.awaregaming.AwareGaming.service;

import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.support.IntegrationTest;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class RouletteIntegrationTest extends IntegrationTest {

    /** El azar no se puede fijar hasta T-022: se comprueba que cada jugada cierre, salga lo que salga. */
    @Test
    void play_evenBet_paysTwiceOnlyOnEvenNumbersAndUpdatesCredits() throws Exception {
        User user = newUser();
        int credits = 1000;

        for (int i = 0; i < 20; i++) {
            JsonNode play = play(user, "{\"betTypeRoulette\":\"EVEN\",\"betAmount\":10}");
            int number = play.get("winningNumber").asInt();
            boolean wins = number != 0 && number % 2 == 0;
            credits += wins ? 10 : -10;

            assertThat(number).isBetween(0, 36);
            assertThat(play.get("result").asText()).isEqualTo(wins ? "WIN" : "LOSE");
            assertThat(play.get("winningAmount").asInt()).isEqualTo(wins ? 20 : 0);
            assertThat(play.get("newCredit").asInt()).isEqualTo(credits);
        }

        assertThat(reload(user).getCredits()).isEqualTo(credits);
        mvc.perform(get("/v1/api/record-game").header("Authorization", bearer(user)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(20));
    }

    private JsonNode play(User user, String bet) throws Exception {
        String json = mvc.perform(post("/v1/api/game/play-roulette").header("Authorization", bearer(user))
                        .contentType(MediaType.APPLICATION_JSON).content(bet))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return new ObjectMapper().readTree(json);
    }
}

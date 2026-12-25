package com.awaregaming.AwareGaming.security;

import com.awaregaming.AwareGaming.model.Enum.Role;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.support.IntegrationTest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Los errores salen con el código correcto y en application/problem+json (RFC 9457). */
class ErrorContractTest extends IntegrationTest {

    /** La segunda pasa los 72 bytes que admite BCrypt para guardar una contraseña. */
    @ParameterizedTest
    @ValueSource(strings = {"otra-clave", "ññññññññññññññññññññññññññññññññññññññññ"})
    void login_wrongPasswordOrUnknownEmail_answersTheSame401(String password) throws Exception {
        String wrongPassword = login(newUser().getEmail(), password)
                .andExpect(status().isUnauthorized())
                .andReturn().getResponse().getContentAsString();
        String unknownEmail = login("nadie@awaregaming.test", password)
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("BAD_CREDENTIALS"))
                .andReturn().getResponse().getContentAsString();

        assertThat(wrongPassword).isEqualTo(unknownEmail);
    }

    @Test
    void deactivatedAccount_cannotLoginNorUseAnOldToken() throws Exception {
        User user = newUser();
        String token = bearer(user);
        user.setActive(false);
        users.save(user);

        login(user.getEmail(), PASSWORD).andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCOUNT_DISABLED"));
        login(user.getEmail(), "otra-clave").andExpect(status().isUnauthorized());
        mvc.perform(get("/v1/api/user").header("Authorization", token)).andExpect(status().isUnauthorized());
    }

    @ParameterizedTest
    @ValueSource(strings = {"basura", "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ4In0.firma", ""})
    void invalidToken_answers401WithCors(String token) throws Exception {
        mvc.perform(get("/v1/api/user").header("Authorization", "Bearer " + token)
                        .header("Origin", "http://localhost:5173"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(header().exists("Access-Control-Allow-Origin"));
    }

    @Test
    void unreadableJson_answers400() throws Exception {
        mvc.perform(post("/v1/api/auth/login").contentType(MediaType.APPLICATION_JSON).content("{roto"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
    }

    @Test
    void register_emptyBody_listsEveryField() throws Exception {
        mvc.perform(post("/v1/api/auth/register").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_REQUEST"))
                .andExpect(jsonPath("$.errors.email").exists())
                .andExpect(jsonPath("$.errors.password").exists())
                .andExpect(jsonPath("$.errors.dni").exists())
                .andExpect(jsonPath("$.errors.firstName").exists())
                .andExpect(jsonPath("$.errors.age").exists());
    }

    @ParameterizedTest
    @ValueSource(strings = {"/user/999999", "/posts/999999", "/game/999999", "/posts/999999/comments"})
    void missingResource_answers404(String path) throws Exception {
        mvc.perform(get("/v1/api" + path).header("Authorization", bearer(newUser(Role.ADMIN))))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', textBlock = """
            play-roulette | {"betTypeRoulette":"COLOR","betAmount":-500}
            play-roulette | {"betTypeRoulette":"COLOR","betAmount":0}
            play-roulette | {"betTypeRoulette":"COLOR"}
            play-roulette | {"betAmount":10}
            play-roulette | {"betTypeRoulette":"OTRA","betAmount":10}
            play-roulette | {"betTypeRoulette":"NUMBER","betAmount":10}
            play-roulette | {"betTypeRoulette":"NUMBER","betAmount":10,"betNumber":37}
            play-roulette | {"betTypeRoulette":"NUMBER","betAmount":10,"betNumber":-1}
            play-dice     | {"betType":"TOTAL","betAmount":-10,"betDice1":7}
            play-dice     | {"betType":"TOTAL","betAmount":10}
            play-dice     | {"betType":"TOTAL","betAmount":10,"betDice1":1}
            play-dice     | {"betType":"TOTAL","betAmount":10,"betDice1":13}
            play-dice     | {"betType":"INDIVIDUAL","betAmount":10,"betDice1":3}
            play-dice     | {"betType":"INDIVIDUAL","betAmount":10,"betDice1":7,"betDice2":1}
            """)
    void invalidBet_answers400AndKeepsCredits(String game, String bet) throws Exception {
        User user = newUser();

        play(user, game, bet).andExpect(status().isBadRequest());

        assertThat(reload(user).getCredits()).isEqualTo(1000);
    }

    @Test
    void betAboveCredits_answers409AndKeepsCredits() throws Exception {
        User user = newUser();
        user.setCredits(5);
        users.save(user);

        play(user, "play-roulette", "{\"betTypeRoulette\":\"COLOR\",\"betAmount\":6}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("INSUFFICIENT_CREDITS"));

        assertThat(reload(user).getCredits()).isEqualTo(5);
    }

    @Test
    void updateProfile_ignoresCreditsRoleEmailAndAge() throws Exception {
        User user = newUser();

        mvc.perform(put("/v1/api/user/" + user.getIdUser()).header("Authorization", bearer(user))
                        .contentType(MediaType.APPLICATION_JSON).content("""
                                {"firstName":"Ana","credits":99999,"role":"ADMIN","email":"x@awaregaming.test","age":99}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.firstName").value("Ana"));

        User saved = reload(user);
        assertThat(saved.getFirstName()).isEqualTo("Ana");
        assertThat(saved.getLastName()).isEqualTo(user.getLastName());
        assertThat(saved.getCredits()).isEqualTo(1000);
        assertThat(saved.getRole()).isEqualTo(user.getRole());
        assertThat(saved.getEmail()).isEqualTo(user.getEmail());
        assertThat(saved.getAge()).isEqualTo(user.getAge());
    }

    @Test
    void changePassword_needsTheCurrentOne() throws Exception {
        User user = newUser();

        updatePassword(user, "Clave-nueva-1", null).andExpect(status().isBadRequest());
        updatePassword(user, "Clave-nueva-1", "otra-clave").andExpect(status().isBadRequest());
        login(user.getEmail(), PASSWORD).andExpect(status().isOk());

        updatePassword(user, "Clave-nueva-1", PASSWORD).andExpect(status().isOk());
        login(user.getEmail(), "Clave-nueva-1").andExpect(status().isOk());
    }

    @Test
    void updateDni_alreadyTaken_answers409() throws Exception {
        User user = newUser();

        mvc.perform(put("/v1/api/user/" + user.getIdUser()).header("Authorization", bearer(user))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"dni\":\"%s\"}".formatted(newUser().getDni())))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("DNI_TAKEN"));
    }

    @ParameterizedTest
    @ValueSource(ints = {-5, 0, 10_001})
    void addCredits_amountOutOfRange_answers400(int amount) throws Exception {
        User user = newUser();

        mvc.perform(post("/v1/api/user/credits-by-id?id=" + user.getIdUser() + "&amount=" + amount)
                        .header("Authorization", bearer(newUser(Role.ADMIN))))
                .andExpect(status().isBadRequest());

        assertThat(reload(user).getCredits()).isEqualTo(1000);
    }

    @Test
    void support_needsSessionAndText() throws Exception {
        mvc.perform(post("/v1/api/support").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/v1/api/support").header("Authorization", bearer(newUser()))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"subject\":\" \"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.subject").exists())
                .andExpect(jsonPath("$.errors.description").exists());
    }

    private ResultActions login(String email, String password) throws Exception {
        return mvc.perform(post("/v1/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, password)));
    }

    private ResultActions play(User user, String game, String bet) throws Exception {
        return mvc.perform(post("/v1/api/game/" + game.trim()).header("Authorization", bearer(user))
                .contentType(MediaType.APPLICATION_JSON).content(bet));
    }

    private ResultActions updatePassword(User user, String password, String current) throws Exception {
        String currentField = current == null ? "" : ",\"currentPassword\":\"%s\"".formatted(current);
        return mvc.perform(put("/v1/api/user/" + user.getIdUser()).header("Authorization", bearer(user))
                .contentType(MediaType.APPLICATION_JSON).content("{\"password\":\"%s\"%s}".formatted(password, currentField)));
    }
}

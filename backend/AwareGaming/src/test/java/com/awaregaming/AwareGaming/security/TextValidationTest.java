package com.awaregaming.AwareGaming.security;

import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.support.IntegrationTest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Textos que parecen válidos y no lo son. Los escapes van en el JSON, no en Java. */
class TextValidationTest extends IntegrationTest {

    private static final String UNICODE_SPACES = "\\u2003\\u00a0";
    private static final String NUL = "Hola\\u0000";

    @ParameterizedTest
    @ValueSource(strings = {" ", UNICODE_SPACES})
    void onlySpaces_answers400(String blank) throws Exception {
        User user = newUser();

        send(post("/v1/api/auth/register"), user, registration(blank, "Clave-larga-1"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.firstName").exists());
        send(put("/v1/api/user/" + user.getIdUser()), user, "{\"lastName\":\"%s\"}".formatted(blank))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.lastName").exists());
        send(post("/v1/api/posts"), user, "{\"title\":\"%s\",\"description\":\"Texto\",\"category\":\"GAMES\"}".formatted(blank))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.title").exists());
        send(post("/v1/api/posts/1/comments"), user, "{\"comment\":\"%s\"}".formatted(blank))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.comment").exists());
    }

    @Test
    void nullCharacter_answers400AndNotConflict() throws Exception {
        User user = newUser();

        send(post("/v1/api/posts"), user, "{\"title\":\"%s\",\"description\":\"Texto\",\"category\":\"GAMES\"}".formatted(NUL))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("INVALID_REQUEST"));
        send(post("/v1/api/auth/login"), user, "{\"email\":\"%s\",\"password\":\"x\"}".formatted(NUL))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("INVALID_REQUEST"));
    }

    @Test
    void passwordOver72Bytes_answers400EvenWithFewerCharacters() throws Exception {
        User user = newUser();
        String fits = "ñ".repeat(36);

        send(post("/v1/api/auth/register"), user, registration("Ana", fits + "a"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.password").exists());
        changePassword(user, fits + "a").andExpect(status().isBadRequest());
        changePassword(user, " ".repeat(8)).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.password").exists());
        changePassword(user, fits).andExpect(status().isOk());
    }

    @Test
    void theApiOnlySpeaksJson() throws Exception {
        mvc.perform(post("/v1/api/posts").header("Authorization", bearer(newUser()))
                        .contentType("application/yaml").content("title: Hola\ndescription: Texto\ncategory: GAMES"))
                .andExpect(status().isUnsupportedMediaType());
    }

    private ResultActions changePassword(User user, String password) throws Exception {
        return send(put("/v1/api/user/" + user.getIdUser()), user,
                "{\"password\":\"%s\",\"currentPassword\":\"%s\"}".formatted(password, PASSWORD));
    }

    private String registration(String firstName, String password) {
        return """
                {"firstName":"%s","lastName":"Prueba","email":"texto@awaregaming.test","password":"%s","dni":"T-texto","age":30}
                """.formatted(firstName, password);
    }

    private ResultActions send(MockHttpServletRequestBuilder request, User user, String json) throws Exception {
        return mvc.perform(request.header("Authorization", bearer(user))
                .contentType(MediaType.APPLICATION_JSON).characterEncoding("UTF-8").content(json));
    }
}

package com.awaregaming.AwareGaming.auth;

import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.support.IntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.emptyOrNullString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AuthIntegrationTest extends IntegrationTest {

    @Test
    void register_adult_createsUserWithInitialCreditsAndToken() throws Exception {
        register("ana@awaregaming.test", "R1", 18)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.token", not(emptyOrNullString())));

        User saved = users.findByEmail("ana@awaregaming.test").orElseThrow();
        assertThat(saved.getCredits()).isEqualTo(1000);
        assertThat(saved.getPassword()).isNotEqualTo(PASSWORD);
    }

    @Test
    void register_underage_isRejectedAndNotSaved() throws Exception {
        register("menor@awaregaming.test", "R2", 17)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("menor de edad")));

        assertThat(users.findByEmail("menor@awaregaming.test")).isEmpty();
    }

    @Test
    void register_repeatedEmailOrDni_saysWhichOne() throws Exception {
        User existing = newUser();

        register(existing.getEmail(), "R3", 30)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("email")));
        register("otra@awaregaming.test", existing.getDni(), 30)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("dni")));
    }

    @Test
    void login_validCredentials_returnsTokenThatOpensTheProfile() throws Exception {
        User user = newUser();

        String body = mvc.perform(post("/v1/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"%s\",\"password\":\"%s\"}".formatted(user.getEmail(), PASSWORD)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        String token = body.replaceAll(".*\"token\":\"([^\"]+)\".*", "$1");

        mvc.perform(get("/v1/api/user").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(user.getEmail()))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    private ResultActions register(String email, String dni, int age) throws Exception {
        return mvc.perform(post("/v1/api/auth/register").contentType(MediaType.APPLICATION_JSON).content("""
                {"firstName":"Ana","lastName":"Prueba","email":"%s","password":"%s","dni":"%s","age":%d}
                """.formatted(email, PASSWORD, dni, age)));
    }
}

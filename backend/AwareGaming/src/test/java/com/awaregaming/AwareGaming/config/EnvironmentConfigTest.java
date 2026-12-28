package com.awaregaming.AwareGaming.config;

import com.awaregaming.AwareGaming.support.IntegrationTest;
import com.awaregaming.AwareGaming.utils.DataLoader;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationContext;
import org.springframework.http.HttpHeaders;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class EnvironmentConfigTest extends IntegrationTest {

    @Autowired
    private ApplicationContext context;

    @Test
    void anAllowedOriginCanCallTheApi() throws Exception {
        mvc.perform(options("/v1/api/posts")
                        .header(HttpHeaders.ORIGIN, "http://localhost:5173")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, "authorization,content-type"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://localhost:5173"));
    }

    @Test
    void anotherOriginIsRejected() throws Exception {
        mvc.perform(options("/v1/api/posts")
                        .header(HttpHeaders.ORIGIN, "http://evil.example")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN));
    }

    /** Con HTTPS, el proxy recibe https://… y le habla a la app por HTTP: el origen igual es el propio sitio. */
    @Test
    void behindAProxy_thePublicSiteIsNotAnotherOrigin() throws Exception {
        mvc.perform(get("/v1/api/posts")
                        .header(HttpHeaders.ORIGIN, "https://aware.example")
                        .header("X-Forwarded-Host", "aware.example")
                        .header("X-Forwarded-Proto", "https"))
                .andExpect(status().isUnauthorized());
    }

    /** Sin este encabezado el navegador esconde el 401 y el front no sabe que venció la sesión. */
    @Test
    void anErrorAlsoCarriesTheCorsHeader() throws Exception {
        mvc.perform(get("/v1/api/user").header(HttpHeaders.ORIGIN, "http://localhost:5173"))
                .andExpect(status().isUnauthorized())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://localhost:5173"));
    }

    @Test
    void demoUsersAreNotCreatedUnlessAsked() {
        assertThat(context.getBeansOfType(DataLoader.class)).isEmpty();
    }
}

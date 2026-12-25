package com.awaregaming.AwareGaming;

import com.awaregaming.AwareGaming.support.IntegrationTest;
import org.junit.jupiter.api.Test;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AwareGamingApplicationTests extends IntegrationTest {

	@Test
	void contextLoads() throws Exception {
		mvc.perform(get("/v3/api-docs")).andExpect(status().isOk());
	}

}

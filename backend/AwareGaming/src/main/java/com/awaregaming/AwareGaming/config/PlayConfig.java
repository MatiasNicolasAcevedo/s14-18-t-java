package com.awaregaming.AwareGaming.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.security.SecureRandom;
import java.time.Clock;
import java.util.random.RandomGenerator;

/** El azar y la hora entran por acá para que los tests puedan elegirlos. */
@Configuration
public class PlayConfig {

    @Bean
    public RandomGenerator random() {
        return new SecureRandom();
    }

    @Bean
    public Clock clock() {
        return Clock.systemUTC();
    }
}

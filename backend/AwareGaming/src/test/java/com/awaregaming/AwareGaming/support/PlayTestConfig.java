package com.awaregaming.AwareGaming.support;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.random.RandomGenerator;

/** Hora y azar que un test puede elegir. Sin elegir, son los de verdad. */
@TestConfiguration
public class PlayTestConfig {

    @Bean
    @Primary
    TestClock testClock() {
        return new TestClock();
    }

    @Bean
    @Primary
    TestLuck testLuck() {
        return new TestLuck();
    }

    public static class TestClock extends Clock {
        private volatile Instant fixed;

        public void set(String instant) {
            fixed = Instant.parse(instant);
        }

        public void advance(Duration duration) {
            fixed = fixed.plus(duration);
        }

        void reset() {
            fixed = null;
        }

        @Override
        public Instant instant() {
            return fixed == null ? Instant.now() : fixed;
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            throw new UnsupportedOperationException();
        }
    }

    public static class TestLuck implements RandomGenerator {
        private final Deque<Integer> next = new ArrayDeque<>();

        /** Los próximos números que salen, contando desde 0 como {@code nextInt}. */
        public void willBe(int... numbers) {
            for (int number : numbers) {
                next.add(number);
            }
        }

        public void reset() {
            next.clear();
        }

        @Override
        public synchronized int nextInt(int bound) {
            return next.isEmpty() ? RandomGenerator.getDefault().nextInt(bound) : next.remove();
        }

        @Override
        public long nextLong() {
            throw new UnsupportedOperationException();
        }
    }
}

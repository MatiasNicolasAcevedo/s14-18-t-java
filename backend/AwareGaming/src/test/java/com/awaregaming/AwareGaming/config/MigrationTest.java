package com.awaregaming.AwareGaming.config;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.testcontainers.postgresql.PostgreSQLContainer;

import static org.assertj.core.api.Assertions.assertThat;

/** Las jugadas de 2024 pasan al historial nuevo con lo que cobraron. */
class MigrationTest {

    @Test
    void oldPlays_keepTheirBetAndPayout() {
        try (var postgres = new PostgreSQLContainer("postgres:16-alpine")) {
            postgres.start();
            var source = new DriverManagerDataSource(postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword());
            Flyway.configure().dataSource(source).target("1").load().migrate();
            var jdbc = new JdbcTemplate(source);
            jdbc.execute("""
                    INSERT INTO record_by_game (bet_type, bet_amount, bet_number, winning_number, result) VALUES
                    ('NUMBER', 10, 7, 7, 'WIN'), ('EVEN', 10, null, 8, 'WIN'), ('THIRD_ROW', 10, null, 3, 'WIN'),
                    ('FIRST_DOZEN', 10, null, 12, 'WIN'), ('COLOR', 10, null, 0, 'LOSE'), ('ODD', null, null, null, null)
                    """);

            Flyway.configure().dataSource(source).load().migrate();

            assertThat(jdbc.queryForList(
                    "SELECT concat_ws(' ', game, bet, outcome, amount, payout, played_at) FROM play ORDER BY id", String.class))
                    .containsExactly("ROULETTE NUMBER:7 7 10 360", "ROULETTE EVEN 8 10 20", "ROULETTE THIRD_ROW 3 10 30",
                            "ROULETTE FIRST_DOZEN 12 10 30", "ROULETTE COLOR 0 10 0", "ROULETTE ODD 0 0");
        }
    }
}

package com.awaregaming.AwareGaming.config;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.testcontainers.postgresql.PostgreSQLContainer;

import static org.assertj.core.api.Assertions.assertThat;

/** Los datos de 2024 pasan al esquema nuevo sin cambiar de significado. */
class MigrationTest {

    @Test
    void oldData_keepsItsMeaning() {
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
            jdbc.execute("""
                    INSERT INTO "user" (id_user, email, dni, age, is_active, credits) VALUES (1, 'a@a.test', '1', 30, true, 0);
                    INSERT INTO posts (id_post, title, created_at, updated_at, user_id_user) VALUES
                    (1, 'sin editar', '2024-04-20 10:00:00', '2024-04-20 10:00:00.000012', 1),
                    (2, 'editada', '2024-04-20 10:00:00', '2024-04-20 10:05:00', 1);
                    INSERT INTO comment (id_post, id_user, is_deleted, comment, created_at, updated_at) VALUES
                    (1, 1, false, 'sin editar', '2024-04-20 10:00:00', '2024-04-20 10:00:00.000012'),
                    (1, 1, false, 'editado', '2024-04-20 10:00:00', '2024-04-20 10:05:00'),
                    (1, 1, false, 'sin fecha', null, '2024-04-20 10:00:00')
                    """);

            Flyway.configure().dataSource(source).load().migrate();

            assertThat(jdbc.queryForList(
                    "SELECT concat_ws(' ', game, bet, outcome, amount, payout, played_at) FROM play ORDER BY id", String.class))
                    .containsExactly("ROULETTE NUMBER:7 7 10 360", "ROULETTE EVEN 8 10 20", "ROULETTE THIRD_ROW 3 10 30",
                            "ROULETTE FIRST_DOZEN 12 10 30", "ROULETTE COLOR 0 10 0", "ROULETTE ODD 0 0");
            // La app de 2024 guardaba las dos horas con microsegundos de diferencia
            assertThat(jdbc.queryForList("SELECT title FROM posts WHERE updated_at > created_at", String.class))
                    .containsExactly("editada");
            assertThat(jdbc.queryForList("SELECT comment FROM comment WHERE updated_at IS NOT NULL", String.class))
                    .containsExactly("editado");
        }
    }
}

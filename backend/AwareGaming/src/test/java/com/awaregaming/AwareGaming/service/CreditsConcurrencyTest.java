package com.awaregaming.AwareGaming.service;

import com.awaregaming.AwareGaming.dto.RouletteBetRequestDto;
import com.awaregaming.AwareGaming.dto.UserUpdateRequest;
import com.awaregaming.AwareGaming.exceptions.ApiException;
import com.awaregaming.AwareGaming.model.Enum.BetTypeRoulette;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.support.IntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.stream.IntStream;

import static org.assertj.core.api.Assertions.assertThat;

/** Los créditos cierran aunque lleguen varios pedidos de la misma persona a la vez. */
class CreditsConcurrencyTest extends IntegrationTest {

    @Autowired
    private GameService gameService;
    @Autowired
    private UserService userService;

    @Test
    void simultaneousBets_neverSpendTheSameCreditsTwice() throws Exception {
        User user = newUser();
        user.setCredits(100);
        users.save(user);

        List<Integer> changes = atOnce(20, () -> bet(user, 60));

        int credits = reload(user).getCredits();
        assertThat(credits).isNotNegative();
        assertThat(credits).isEqualTo(100 + changes.stream().mapToInt(Integer::intValue).sum());
    }

    @Test
    void addingCreditsAndEditingTheProfileWhilePlaying_loseNothing() throws Exception {
        User user = newUser();

        List<Integer> changes = atOnce(30, new Callable<>() {
            private int turn;

            @Override
            public Integer call() {
                int mine;
                synchronized (this) {
                    mine = turn++;
                }
                return switch (mine % 3) {
                    case 0 -> bet(user, 1);
                    case 1 -> {
                        userService.addCredits(user.getIdUser(), 7);
                        yield 7;
                    }
                    default -> {
                        userService.update(user.getIdUser(),
                                new UserUpdateRequest("Nombre " + mine, null, null, null, null));
                        yield 0;
                    }
                };
            }
        });

        assertThat(reload(user).getCredits())
                .isEqualTo(1000 + changes.stream().mapToInt(Integer::intValue).sum());
    }

    /** Lo que cambió el saldo: 0 si la apuesta se rechazó por falta de créditos. */
    private int bet(User user, int amount) {
        try {
            var play = gameService.playRoulette(
                    new RouletteBetRequestDto(BetTypeRoulette.EVEN, amount, null), user.getIdUser());
            return play.getWinningAmount() - amount;
        } catch (ApiException e) {
            assertThat(e.getCode()).isEqualTo("INSUFFICIENT_CREDITS");
            return 0;
        }
    }

    private static <T> List<T> atOnce(int times, Callable<T> action) throws Exception {
        try (var pool = Executors.newFixedThreadPool(8)) {
            List<Future<T>> results = pool.invokeAll(IntStream.range(0, times).mapToObj(i -> action).toList());
            var values = new java.util.ArrayList<T>();
            for (Future<T> result : results) {
                values.add(result.get());
            }
            return values;
        }
    }
}

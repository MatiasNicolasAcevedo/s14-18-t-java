package com.awaregaming.AwareGaming.utils;

import com.awaregaming.AwareGaming.games.Dice;
import com.awaregaming.AwareGaming.games.Roulette;
import com.awaregaming.AwareGaming.games.Slot;
import com.awaregaming.AwareGaming.games.Spin;
import com.awaregaming.AwareGaming.model.*;
import com.awaregaming.AwareGaming.model.Enum.BetTypeRoulette;
import com.awaregaming.AwareGaming.model.Enum.PostCategory;
import com.awaregaming.AwareGaming.model.Enum.Role;
import com.awaregaming.AwareGaming.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBooleanProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * Datos de ejemplo para una base vacía, solo con {@code DEMO_DATA=true}. Las personas son inventadas
 * y sus textos informan: nada se presenta como el testimonio de alguien real.
 */
@Component
@RequiredArgsConstructor
@ConditionalOnBooleanProperty("demo.data")
public class DataLoader implements CommandLineRunner {

    /** Pública a propósito: figura en el README. */
    private static final String PASSWORD = "Demo1234!";
    private static final BetTypeRoulette[] FAVORITES = {
            BetTypeRoulette.COLOR, BetTypeRoulette.EVEN, BetTypeRoulette.FIRST_DOZEN, BetTypeRoulette.NUMBER};

    private final IUserRepository users;
    private final IPostsRepository posts;
    private final ICommentRepository comments;
    private final IPlayRepository plays;
    private final PasswordEncoder passwordEncoder;
    private final Clock clock;

    @Override
    @Transactional
    public void run(String... args) {
        if (users.count() > 0) {
            return;
        }
        String password = passwordEncoder.encode(PASSWORD);
        User mora = user("Mora", "Quiroga", "mora", 29, Role.USER, password);
        User teo = user("Teo", "Ledesma", "teo", 41, Role.USER, password);
        User irina = user("Irina", "Salvo", "irina", 34, Role.USER, password);
        User bruno = user("Bruno", "Pereyra", "bruno", 52, Role.USER, password);
        User admin = user("Equipo", "Aware", "admin", 35, Role.ADMIN, password);

        seedPosts(mora, teo, irina, bruno, admin);
        seedPlays(mora);
    }

    private User user(String firstName, String lastName, String alias, int age, Role role, String password) {
        return users.save(User.builder().firstName(firstName).lastName(lastName).email(alias + "@awaregaming.local")
                .password(password).dni("DEMO-" + alias).age(age).credits(1000).role(role).isActive(true).build());
    }

    private void seedPosts(User mora, User teo, User irina, User bruno, User admin) {
        post(admin, 1, PostCategory.RESPONSIBLE_PLAY, "Cómo funcionan tus límites",
                "Podés fijar cuánto perder por día, cuánto apostar por jugada y cuántos minutos seguidos jugar. Bajar un "
                        + "límite vale en el momento. Subirlo espera 24 horas: así la decisión la tomás en frío y no en medio de una racha.",
                List.of(mora, teo, irina, bruno),
                new Reply(teo, "Lo de las 24 horas me parece lo mejor pensado de la app."),
                new Reply(irina, "¿Se puede bajar un límite y dejar los otros igual?"),
                new Reply(admin, "Sí, cada uno se cambia por separado."));
        post(irina, 3, PostCategory.GAMES, "Por qué la ruleta siempre gana a la larga",
                "La ruleta europea tiene 37 números, pero acertar uno paga como si hubiera 36. Ese número de diferencia, el 0, "
                        + "es toda la ventaja: de cada 100 créditos apostados vuelven, en promedio, 97,3. No hay forma de repartir las "
                        + "apuestas que lo cambie, porque todas tienen la misma desventaja.",
                List.of(mora, bruno),
                new Reply(bruno, "En la americana es peor: suma el doble cero y vuelven 94,7."),
                new Reply(mora, "Nunca lo había visto explicado en una sola cuenta."));
        post(teo, 6, PostCategory.RESPONSIBLE_PLAY, "«Ya tiene que salir»: la falacia del apostador",
                "Si salió negro seis veces, ¿conviene ir al otro color? No. La ruleta no tiene memoria: cada tiro tiene las mismas "
                        + "probabilidades que el anterior. Creer que algo «está por salir» es una de las razones más comunes para apostar de más.",
                List.of(mora, irina, admin),
                new Reply(mora, "Me gusta que la app muestre la probabilidad antes de apostar. Ayuda a no caer en esto."));
        post(mora, 9, PostCategory.WELLBEING, "Ideas para el descanso de 15 minutos",
                "Cuando se termina el tiempo de juego, la app pide un descanso. Algunas ideas: salir a caminar una cuadra, "
                        + "poner agua para el mate, contestar ese mensaje pendiente o escuchar tres canciones enteras.",
                List.of(teo, irina),
                new Reply(irina, "Sumo: estirar la espalda lejos de la pantalla."),
                new Reply(bruno, "Tres canciones enteras es una gran medida."));
        post(bruno, 13, PostCategory.GAMES, "Dados: el 7 sale más, pero paga menos",
                "Con dos dados hay 36 combinaciones y seis suman 7, así que es la suma más probable. Justo por eso acá paga ×5, "
                        + "mientras que el 2 y el 12, con una sola combinación cada uno, pagan ×35. Más chances no es más ganancia.",
                List.of(teo),
                new Reply(teo, "Hice la cuenta con el 7: de cada 100 vuelven 83. Es la peor de la mesa."));
        post(admin, 18, PostCategory.WELLBEING, "Señales para tomarse una pausa",
                "Jugar para recuperar lo perdido, esconder cuánto se juega o descuidar el sueño son buenas razones para parar. "
                        + "Desde el panel podés tomarte una pausa de 1, 7 o 30 días, y no se puede cancelar. Si el juego con dinero te "
                        + "preocupa, a vos o a alguien cercano, hablarlo con una persona de confianza o un profesional es un buen primer paso.",
                List.of(mora, teo, irina, bruno));
        post(irina, 24, PostCategory.COMMUNITY, "Presentate acá",
                "Este espacio es para conocernos. Contá qué juego probaste primero y qué te sorprendió de las probabilidades.",
                List.of(bruno),
                new Reply(mora, "Spin Wise. Me sorprendió que todas las apuestas tuvieran la misma desventaja."),
                new Reply(bruno, "Dice Aware, y todavía no puedo creer lo del 7."));
    }

    private record Reply(User author, String text) {
    }

    private void post(User author, int daysAgo, PostCategory category, String title, String text, List<User> likes, Reply... replies) {
        Instant at = clock.instant().minus(Duration.ofDays(daysAgo));
        Post post = posts.saveAndFlush(Post.builder().user(author).category(category).title(title).description(text)
                .createdAt(at).updatedAt(at).build());
        for (int i = 0; i < replies.length; i++) {
            comments.save(Comment.builder().post(post).user(replies[i].author()).comment(replies[i].text())
                    .createdAt(at.plus(Duration.ofHours(2L * i + 1))).build());
        }
        likes.forEach(user -> posts.like(post.getIdPost(), user.getIdUser()));
    }

    /** Un mes de jugadas para que el panel y las estadísticas tengan qué mostrar. Siempre las mismas, con un resultado cercano al esperado. */
    private void seedPlays(User user) {
        Random random = new Random(331);
        List<Play> history = new ArrayList<>();
        for (int day = 29; day >= 1; day--) {
            if (random.nextInt(4) == 0) {
                continue;
            }
            Instant at = clock.instant().minus(Duration.ofDays(day));
            int bets = 5 + random.nextInt(8);
            for (int i = 0; i < bets; i++) {
                Spin spin = spin(random);
                int amount = 5 * (1 + random.nextInt(3));
                history.add(Play.builder().user(user).game(spin.game()).bet(spin.odds().bet()).outcome(spin.outcome())
                        .amount(amount).payout(amount * spin.multiplier()).expectedPayout(amount * spin.odds().returnRate())
                        .playedAt(at).build());
                at = at.plusSeconds(60 + random.nextInt(120));
            }
        }
        plays.saveAll(history);
    }

    private static Spin spin(Random random) {
        return switch (random.nextInt(4)) {
            case 0 -> Dice.total(2 + random.nextInt(11), 1 + random.nextInt(6), 1 + random.nextInt(6));
            case 1 -> Slot.spin(random.nextInt(Slot.STOPS), random.nextInt(Slot.STOPS), random.nextInt(Slot.STOPS));
            default -> Roulette.spin(FAVORITES[random.nextInt(FAVORITES.length)], random.nextInt(Roulette.NUMBERS),
                    random.nextInt(Roulette.NUMBERS));
        };
    }
}

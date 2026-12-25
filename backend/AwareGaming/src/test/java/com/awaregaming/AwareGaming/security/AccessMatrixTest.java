package com.awaregaming.AwareGaming.security;

import com.awaregaming.AwareGaming.model.Comment;
import com.awaregaming.AwareGaming.model.Enum.PostCategory;
import com.awaregaming.AwareGaming.model.Enum.Role;
import com.awaregaming.AwareGaming.model.Game;
import com.awaregaming.AwareGaming.model.Post;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.repository.ICommentRepository;
import com.awaregaming.AwareGaming.repository.IGameRepository;
import com.awaregaming.AwareGaming.repository.IPostsRepository;
import com.awaregaming.AwareGaming.support.IntegrationTest;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.time.Instant;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;

/** Cada endpoint privado, pedido sin sesión, por otro usuario, por el dueño del dato y por un ADMIN. */
class AccessMatrixTest extends IntegrationTest {

    private static final Map<String, String> BODIES = Map.of(
            "user", "{\"firstName\":\"Nuevo\"}",
            "game", "{\"name\":\"Juego\",\"features\":[],\"rules\":[]}",
            "post", "{\"title\":\"Título\",\"description\":\"Texto\",\"category\":\"GAMES\"}",
            "comment", "{\"comment\":\"Texto\"}",
            "roulette", "{\"betTypeRoulette\":\"COLOR\",\"betAmount\":1}",
            "slot", "{\"betAmount\":1}",
            "limits", "{\"maxBet\":10}",
            "break", "{\"days\":1}",
            "support", "{\"subject\":\"Asunto\",\"description\":\"Texto\"}",
            "dice", "{\"betType\":\"TOTAL\",\"betAmount\":1,\"betDice1\":7}");

    @Autowired
    private IPostsRepository posts;
    @Autowired
    private ICommentRepository comments;
    @Autowired
    private IGameRepository games;

    @ParameterizedTest(name = "{0} {1}")
    @CsvSource(textBlock = """
            # método, ruta,                      cuerpo,  sin sesión, otro, dueño, ADMIN
            GET,    /user,                       -,        401, 200, 200, 200
            GET,    /user/all,                   -,        401, 403, 403, 200
            GET,    /user/{user},                -,        401, 403, 200, 200
            PUT,    /user/{user},                user,     401, 403, 200, 200
            DELETE, /user/{user},                -,        401, 403, 204, 204
            POST,   /user/credits?amount=1000,   -,        401, 405, 405, 405
            POST,   '/user/credits-by-id?id={user}&amount=5', -, 401, 403, 403, 200
            GET,    /game,                       -,        401, 200, 200, 200
            GET,    /game/{game},                -,        401, 200, 200, 200
            POST,   /game,                       game,     401, 403, 403, 201
            DELETE, /game/{game},                -,        401, 403, 403, 204
            POST,   /game/play-roulette,         roulette, 401, 200, 200, 200
            POST,   /game/play-dice,             dice,     401, 200, 200, 200
            POST,   /game/play-slot,             slot,     401, 200, 200, 200
            GET,    /game/odds,                  -,        401, 200, 200, 200
            GET,    /plays,                      -,        401, 200, 200, 200
            GET,    /stats,                      -,        401, 200, 200, 200
            GET,    /limits,                     -,        401, 200, 200, 200
            PUT,    /limits,                     limits,   401, 200, 200, 200
            POST,   /limits/break,               break,    401, 200, 200, 200
            GET,    /posts,                      -,        401, 200, 200, 200
            GET,    /posts/{post},               -,        401, 200, 200, 200
            POST,   /posts,                      post,     401, 201, 201, 201
            PUT,    /posts/{post},               post,     401, 403, 200, 403
            DELETE, /posts/{post},               -,        401, 403, 204, 204
            PUT,    /posts/{post}/like,          -,        401, 204, 204, 204
            DELETE, /posts/{post}/like,          -,        401, 204, 204, 204
            GET,    /posts/{post}/comments,      -,        401, 200, 200, 200
            POST,   /posts/{post}/comments,      comment,  401, 201, 201, 201
            PUT,    /comments/{comment},         comment,  401, 403, 200, 403
            DELETE, /comments/{comment},         -,        401, 403, 204, 204
            POST,   /support,                    support,  401, 204, 204, 204
            GET,    /ruta-que-no-existe,         -,        401, 404, 404, 404
            """)
    void endpoint_answersAccordingToWhoAsks(String method, String path, String body,
                                            int anonymous, int other, int owner, int admin) throws Exception {
        assertThat(List.of(
                call(method, path, body, null),
                call(method, path, body, Who.OTHER),
                call(method, path, body, Who.OWNER),
                call(method, path, body, Who.ADMIN)
        )).as("sin sesión, otro, dueño, ADMIN").containsExactly(anonymous, other, owner, admin);
    }

    private enum Who {OTHER, OWNER, ADMIN}

    /** Datos nuevos en cada pedido: un borrado no cambia el resultado del siguiente. */
    private int call(String method, String path, String body, Who who) throws Exception {
        User owner = newUser();
        Post post = posts.save(Post.builder().title("Título").description("Texto").category(PostCategory.GAMES).user(owner)
                .createdAt(Instant.now()).updatedAt(Instant.now()).build());
        Comment comment = comments.save(Comment.builder().comment("Texto").user(owner).post(post).createdAt(Instant.now()).build());
        Game game = games.save(Game.builder().name("Juego").features(List.of()).rules(List.of()).build());

        Map<String, Object> ids = Map.of("{user}", owner.getIdUser(), "{post}", post.getIdPost(),
                "{comment}", comment.getIdComment(), "{game}", game.getId());
        MockHttpServletRequestBuilder request = request(HttpMethod.valueOf(method), "/v1/api" + fill(path, ids));
        if (!"-".equals(body)) {
            request.contentType(MediaType.APPLICATION_JSON).content(fill(BODIES.get(body), ids));
        }
        if (who != null) {
            User caller = switch (who) {
                case OWNER -> owner;
                case OTHER -> newUser();
                case ADMIN -> newUser(Role.ADMIN);
            };
            request.header("Authorization", bearer(caller));
        }
        return mvc.perform(request).andReturn().getResponse().getStatus();
    }

    private static String fill(String text, Map<String, Object> ids) {
        for (var id : ids.entrySet()) {
            text = text.replace(id.getKey(), id.getValue().toString());
        }
        return text;
    }
}

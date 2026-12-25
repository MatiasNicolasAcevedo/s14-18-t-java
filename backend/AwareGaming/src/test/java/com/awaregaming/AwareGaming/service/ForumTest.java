package com.awaregaming.AwareGaming.service;

import com.awaregaming.AwareGaming.model.Comment;
import com.awaregaming.AwareGaming.model.Enum.PostCategory;
import com.awaregaming.AwareGaming.model.Enum.Role;
import com.awaregaming.AwareGaming.model.Post;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.repository.ICommentRepository;
import com.awaregaming.AwareGaming.repository.IPostsRepository;
import com.awaregaming.AwareGaming.support.IntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.time.Duration;
import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class ForumTest extends IntegrationTest {

    private static final String POST = "{\"title\":\" Hola \",\"description\":\"Texto\",\"category\":\"GAMES\"}";

    @Autowired
    private IPostsRepository posts;
    @Autowired
    private ICommentRepository comments;

    private User owner;
    private User other;
    private Post post;
    private Comment comment;

    @BeforeEach
    void aPostWithAComment() {
        owner = newUser();
        other = newUser();
        post = savePost(owner, PostCategory.COMMUNITY, Instant.now());
        comment = comments.save(Comment.builder().comment("Original").user(owner).post(post).createdAt(Instant.now()).build());
    }

    @Test
    void create_belongsToTheSessionEvenIfTheBodyNamesAnother() throws Exception {
        clock.set("2027-03-10T15:00:00Z");

        send(post("/v1/api/posts"), other, POST.replace("{", "{\"user\":{\"idUser\":%1$d},\"author\":{\"id\":%1$d},".formatted(owner.getIdUser())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.author.id").value(other.getIdUser()))
                .andExpect(jsonPath("$.title").value("Hola"))
                .andExpect(jsonPath("$.category").value("GAMES"))
                .andExpect(jsonPath("$.createdAt").value("2027-03-10T15:00:00Z"))
                .andExpect(jsonPath("$.edited").value(false));
    }

    @Test
    void create_needsAKnownCategory() throws Exception {
        send(post("/v1/api/posts"), other, POST.replace("GAMES", "OTRA")).andExpect(status().isBadRequest());
        send(post("/v1/api/posts"), other, "{\"title\":\"Hola\",\"description\":\"Texto\"}")
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.category").exists());
        send(get("/v1/api/posts?category=OTRA"), other).andExpect(status().isBadRequest());
    }

    @Test
    void edit_marksThePostAndKeepsItsAuthor() throws Exception {
        send(put(path("")), owner, POST).andExpect(status().isOk())
                .andExpect(jsonPath("$.edited").value(true))
                .andExpect(jsonPath("$.author.id").value(owner.getIdUser()));
        send(put(path("")), other, POST).andExpect(status().isForbidden());
        // Nadie escribe con la firma de otra persona: un ADMIN puede borrar, no editar
        send(put(path("")), newUser(Role.ADMIN), POST).andExpect(status().isForbidden());
    }

    @Test
    void like_countsOncePerPersonAndCanBeUndone() throws Exception {
        for (int i = 0; i < 2; i++) {
            send(put(path("/like")), other).andExpect(status().isNoContent());
        }
        send(put(path("/like")), owner).andExpect(status().isNoContent());
        send(get(path("")), other).andExpect(jsonPath("$.likes").value(2)).andExpect(jsonPath("$.liked").value(true));
        send(get(path("")), newUser()).andExpect(jsonPath("$.likes").value(2)).andExpect(jsonPath("$.liked").value(false));

        for (int i = 0; i < 2; i++) {
            send(delete(path("/like")), other).andExpect(status().isNoContent());
        }
        send(get(path("")), other).andExpect(jsonPath("$.likes").value(1)).andExpect(jsonPath("$.liked").value(false));
        send(put("/v1/api/posts/999999/like"), other).andExpect(status().isNotFound());
    }

    @Test
    void list_isPagedNewestFirstAndFiltersByCategory() throws Exception {
        Instant future = Instant.now().plus(Duration.ofDays(365));
        for (int i = 0; i < 11; i++) {
            savePost(owner, PostCategory.WELLBEING, future.plusSeconds(i));
        }
        Post newest = savePost(owner, PostCategory.GAMES, future.plusSeconds(60));

        send(get("/v1/api/posts"), other).andExpect(jsonPath("$.posts.length()").value(10))
                .andExpect(jsonPath("$.posts[0].id").value(newest.getIdPost()));
        send(get("/v1/api/posts?category=WELLBEING&page=1"), other)
                .andExpect(jsonPath("$.page").value(1))
                .andExpect(jsonPath("$.posts[0].category").value("WELLBEING"));
        send(get("/v1/api/posts?page=9999"), other).andExpect(status().isOk()).andExpect(jsonPath("$.posts").isEmpty());
        send(get("/v1/api/posts?page=200000000"), other).andExpect(status().isBadRequest());
    }

    @Test
    void delete_takesCommentsAndLikesWithIt() throws Exception {
        send(put(path("/like")), other).andExpect(status().isNoContent());

        send(delete(path("")), owner).andExpect(status().isNoContent());

        send(get(path("")), owner).andExpect(status().isNotFound());
        send(get(path("/comments")), owner).andExpect(status().isNotFound());
        assertThat(comments.findById(comment.getIdComment())).isEmpty();
    }

    @Test
    void comment_belongsToTheSessionAndIsCounted() throws Exception {
        send(post(path("/comments")), other, "{\"comment\":\" Hola \"}").andExpect(status().isCreated())
                .andExpect(jsonPath("$.author.id").value(other.getIdUser()));

        send(get(path("/comments")), owner).andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[1].comment").value("Hola"))
                .andExpect(jsonPath("$[1].edited").value(false));
        send(get(path("")), owner).andExpect(jsonPath("$.comments").value(2));
    }

    @Test
    void comment_blankTextOrUnknownPost_isRejected() throws Exception {
        send(post(path("/comments")), owner, "{\"comment\":\"  \"}").andExpect(status().isBadRequest());
        send(post("/v1/api/posts/999999/comments"), owner, "{\"comment\":\"Hola\"}").andExpect(status().isNotFound());
    }

    @Test
    void comment_onlyItsAuthorEditsIt() throws Exception {
        send(put(commentPath()), owner, "{\"comment\":\"Editado\"}").andExpect(status().isOk())
                .andExpect(jsonPath("$.edited").value(true));

        send(put(commentPath()), other, "{\"comment\":\"Ajeno\"}").andExpect(status().isForbidden());
        send(delete(commentPath()), other).andExpect(status().isForbidden());

        assertThat(reloadComment().getComment()).isEqualTo("Editado");
        assertThat(reloadComment().isDeleted()).isFalse();
    }

    @Test
    void comment_deletedIsHiddenButKept() throws Exception {
        send(delete(commentPath()), owner).andExpect(status().isNoContent());

        send(get(path("/comments")), owner).andExpect(jsonPath("$").isEmpty());
        send(get(path("")), owner).andExpect(jsonPath("$.comments").value(0));
        send(put(commentPath()), owner, "{\"comment\":\"Editado\"}").andExpect(status().isNotFound());
        assertThat(reloadComment().isDeleted()).isTrue();
    }

    private Post savePost(User author, PostCategory category, Instant at) {
        return posts.save(Post.builder().title("Título").description("Texto").category(category).user(author)
                .createdAt(at).updatedAt(at).build());
    }

    private Comment reloadComment() {
        return comments.findById(comment.getIdComment()).orElseThrow();
    }

    private String path(String rest) {
        return "/v1/api/posts/" + post.getIdPost() + rest;
    }

    private String commentPath() {
        return "/v1/api/comments/" + comment.getIdComment();
    }

    private ResultActions send(MockHttpServletRequestBuilder request, User user, String body) throws Exception {
        return send(request.contentType(MediaType.APPLICATION_JSON).content(body), user);
    }

    private ResultActions send(MockHttpServletRequestBuilder request, User user) throws Exception {
        return mvc.perform(request.header("Authorization", bearer(user)));
    }
}

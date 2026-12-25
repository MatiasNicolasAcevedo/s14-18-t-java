package com.awaregaming.AwareGaming.service;

import com.awaregaming.AwareGaming.model.Post;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.model.Comment;
import com.awaregaming.AwareGaming.repository.ICommentRepository;
import com.awaregaming.AwareGaming.repository.IPostsRepository;
import com.awaregaming.AwareGaming.support.IntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class CommentIntegrationTest extends IntegrationTest {

    @Autowired
    private IPostsRepository posts;
    @Autowired
    private ICommentRepository comments;

    private User owner;
    private Post post;
    private Comment comment;

    @BeforeEach
    void setUp() {
        owner = newUser();
        post = new Post();
        post.setTitle("Título");
        post.setDescription("Texto");
        post.setUser(owner);
        post = posts.save(post);
        comment = comments.save(new Comment(0, "Original", owner, post, false, LocalDateTime.now(), null));
    }

    @Test
    void add_textAndExistingPost_isSavedForTheSessionUser() throws Exception {
        User author = newUser();

        mvc.perform(post("/v1/api/comment/add").header("Authorization", bearer(author))
                        .contentType(MediaType.APPLICATION_JSON).content(body("Hola", post.getIdPost())))
                .andExpect(status().isCreated());

        assertThat(comments.findAll())
                .filteredOn(c -> c.getUser().getIdUser() == author.getIdUser())
                .singleElement().extracting(Comment::getComment).isEqualTo("Hola");
    }

    @Test
    void add_blankTextOrUnknownPost_isRejected() throws Exception {
        mvc.perform(post("/v1/api/comment/add").header("Authorization", bearer(owner))
                        .contentType(MediaType.APPLICATION_JSON).content(body("  ", post.getIdPost())))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/v1/api/comment/add").header("Authorization", bearer(owner))
                        .contentType(MediaType.APPLICATION_JSON).content(body("Hola", 999_999)))
                .andExpect(status().isNotFound());
    }

    @Test
    void update_owner_changesText() throws Exception {
        mvc.perform(put("/v1/api/comment/update/" + comment.getIdComment()).header("Authorization", bearer(owner))
                        .contentType(MediaType.APPLICATION_JSON).content(body("Editado", post.getIdPost())))
                .andExpect(status().isOk());

        assertThat(reloadComment().getComment()).isEqualTo("Editado");
        assertThat(reloadComment().getUpdatedAt()).isNotNull();
    }

    @Test
    void updateAndDelete_otherUser_areRejectedAndChangeNothing() throws Exception {
        String other = bearer(newUser());

        mvc.perform(put("/v1/api/comment/update/" + comment.getIdComment()).header("Authorization", other)
                        .contentType(MediaType.APPLICATION_JSON).content(body("Ajeno", post.getIdPost())))
                .andExpect(status().is4xxClientError());
        mvc.perform(delete("/v1/api/comment/delete/" + comment.getIdComment()).header("Authorization", other))
                .andExpect(status().is4xxClientError());

        assertThat(reloadComment().getComment()).isEqualTo("Original");
        assertThat(reloadComment().isDeleted()).isFalse();
    }

    @Test
    void delete_owner_hidesWithoutErasing() throws Exception {
        mvc.perform(delete("/v1/api/comment/delete/" + comment.getIdComment()).header("Authorization", bearer(owner)))
                .andExpect(status().isOk());

        assertThat(reloadComment().isDeleted()).isTrue();
    }

    private Comment reloadComment() {
        return comments.findById(comment.getIdComment()).orElseThrow();
    }

    private static String body(String text, int postId) {
        return "{\"comment\":\"%s\",\"idPost\":%d}".formatted(text, postId);
    }
}

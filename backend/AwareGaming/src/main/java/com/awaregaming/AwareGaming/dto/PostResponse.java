package com.awaregaming.AwareGaming.dto;

import com.awaregaming.AwareGaming.model.Enum.PostCategory;

import java.time.Instant;

/**
 * @param edited si cambió después de publicarse
 * @param liked  si a quien pregunta le gusta
 */
public record PostResponse(int id, String title, String description, PostCategory category, AuthorResponse author,
                           Instant createdAt, boolean edited, long comments, long likes, boolean liked) {

    /** Las columnas de {@code IPostsRepository.RESPONSE}, en orden. */
    public PostResponse(int id, String title, String description, PostCategory category,
                        int authorId, String firstName, String lastName, Instant createdAt, Instant updatedAt,
                        long comments, long likes, long viewerLikes) {
        this(id, title, description, category, new AuthorResponse(authorId, firstName, lastName),
                createdAt, updatedAt.isAfter(createdAt), comments, likes, viewerLikes > 0);
    }
}

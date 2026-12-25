package com.awaregaming.AwareGaming.dto;

import com.awaregaming.AwareGaming.model.Comment;

import java.time.Instant;

public record CommentResponse(int id, String comment, AuthorResponse author, Instant createdAt, boolean edited) {

    public CommentResponse(Comment comment) {
        this(comment.getIdComment(), comment.getComment(),
                new AuthorResponse(comment.getUser().getIdUser(), comment.getUser().getFirstName(), comment.getUser().getLastName()),
                comment.getCreatedAt(), comment.getUpdatedAt() != null);
    }
}

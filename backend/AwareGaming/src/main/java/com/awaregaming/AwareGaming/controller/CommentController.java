package com.awaregaming.AwareGaming.controller;

import com.awaregaming.AwareGaming.dto.CommentRequestDto;
import com.awaregaming.AwareGaming.dto.CommentResponse;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.service.CommentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** Leer y agregar comentarios va por su publicación: {@link PostsController}. */
@RestController
@RequestMapping("v1/api/comments")
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;

    @PutMapping("/{id}")
    public CommentResponse edit(@PathVariable int id, @Valid @RequestBody CommentRequestDto request, @AuthenticationPrincipal User user) {
        return commentService.edit(id, request, user);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable int id, @AuthenticationPrincipal User user) {
        commentService.delete(id, user);
    }
}

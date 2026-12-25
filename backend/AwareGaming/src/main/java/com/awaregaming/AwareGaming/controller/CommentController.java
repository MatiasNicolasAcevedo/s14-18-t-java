package com.awaregaming.AwareGaming.controller;

import com.awaregaming.AwareGaming.dto.CommentRequestDto;
import com.awaregaming.AwareGaming.dto.CommentResponseDto;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.service.CommentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;


@RestController
@RequestMapping("v1/api/comment")
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;

    @GetMapping
    public List<CommentResponseDto> getActiveComments() {
        return commentService.getActiveComments();
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public List<CommentResponseDto> getAllComments() {
        return commentService.getAllComments();
    }

    @GetMapping("/{id}")
    public CommentResponseDto getCommentById(@PathVariable int id) {
        return commentService.getCommentById(id);
    }

    @PostMapping("/add")
    @ResponseStatus(HttpStatus.CREATED)
    public CommentResponseDto addComment(@Valid @RequestBody CommentRequestDto request, @AuthenticationPrincipal User user) {
        return commentService.addComment(request, user);
    }

    @PutMapping("/update/{id}")
    public CommentResponseDto updateComment(@PathVariable int id, @Valid @RequestBody CommentRequestDto request,
                                            @AuthenticationPrincipal User user) {
        return commentService.updateComment(id, request, user);
    }

    @DeleteMapping("/delete/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteComment(@PathVariable int id, @AuthenticationPrincipal User user) {
        commentService.deleteComment(id, user);
    }
}

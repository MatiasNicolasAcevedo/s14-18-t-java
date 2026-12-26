package com.awaregaming.AwareGaming.controller;

import com.awaregaming.AwareGaming.dto.*;
import com.awaregaming.AwareGaming.model.Enum.PostCategory;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.service.CommentService;
import com.awaregaming.AwareGaming.service.PostsService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hibernate.validator.constraints.Range;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("v1/api/posts")
@RequiredArgsConstructor
public class PostsController {

    private final PostsService postsService;
    private final CommentService commentService;

    @GetMapping
    public PostPageResponse list(@RequestParam(required = false) PostCategory category,
                                 @RequestParam(defaultValue = "0") @Range(min = 0, max = 10_000) int page, @AuthenticationPrincipal User user) {
        return postsService.list(category, page, user);
    }

    @GetMapping("/{id}")
    public PostResponse get(@PathVariable int id, @AuthenticationPrincipal User user) {
        return postsService.get(id, user);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PostResponse create(@Valid @RequestBody PostRequest request, @AuthenticationPrincipal User user) {
        return postsService.create(request, user);
    }

    @PutMapping("/{id}")
    public PostResponse edit(@PathVariable int id, @Valid @RequestBody PostRequest request, @AuthenticationPrincipal User user) {
        return postsService.edit(id, request, user);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable int id, @AuthenticationPrincipal User user) {
        postsService.delete(id, user);
    }

    @PutMapping("/{id}/like")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void like(@PathVariable int id, @AuthenticationPrincipal User user) {
        postsService.like(id, user);
    }

    @DeleteMapping("/{id}/like")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void unlike(@PathVariable int id, @AuthenticationPrincipal User user) {
        postsService.unlike(id, user);
    }

    @GetMapping("/{id}/comments")
    public List<CommentResponse> comments(@PathVariable int id) {
        return commentService.list(id);
    }

    @PostMapping("/{id}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public CommentResponse comment(@PathVariable int id, @Valid @RequestBody CommentRequestDto request,
                                   @AuthenticationPrincipal User user) {
        return commentService.add(id, request, user);
    }
}

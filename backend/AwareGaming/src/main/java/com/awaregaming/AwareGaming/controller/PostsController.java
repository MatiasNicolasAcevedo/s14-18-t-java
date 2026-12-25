package com.awaregaming.AwareGaming.controller;

import com.awaregaming.AwareGaming.dto.PostsRequestDTO;
import com.awaregaming.AwareGaming.dto.PostsResponseDTO;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.service.PostsService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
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
@RequestMapping("v1/api/posts")
@RequiredArgsConstructor
public class PostsController {

    private final PostsService postsService;

    @GetMapping("/get")
    public List<PostsResponseDTO> getAllPosts() {
        return postsService.getAllPosts();
    }

    @GetMapping("/get/{idPost}")
    public PostsResponseDTO getPostById(@PathVariable int idPost) {
        return postsService.getPost(idPost);
    }

    @PostMapping("/save")
    @ResponseStatus(HttpStatus.CREATED)
    public PostsResponseDTO savePost(@Valid @RequestBody PostsRequestDTO request, @AuthenticationPrincipal User user) {
        return postsService.savePost(request, user);
    }

    @PutMapping("/edit/{idPost}")
    public PostsResponseDTO editPost(@PathVariable int idPost, @Valid @RequestBody PostsRequestDTO request,
                                     @AuthenticationPrincipal User user) {
        return postsService.editPost(idPost, request, user);
    }

    @DeleteMapping("/delete/{idPost}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletePost(@PathVariable int idPost, @AuthenticationPrincipal User user) {
        postsService.deletePost(idPost, user);
    }
}

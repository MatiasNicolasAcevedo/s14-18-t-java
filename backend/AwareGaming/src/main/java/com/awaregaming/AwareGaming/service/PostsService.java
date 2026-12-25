package com.awaregaming.AwareGaming.service;

import com.awaregaming.AwareGaming.dto.PostsRequestDTO;
import com.awaregaming.AwareGaming.dto.PostsResponseDTO;
import com.awaregaming.AwareGaming.exceptions.ApiException;
import com.awaregaming.AwareGaming.model.Post;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.repository.IPostsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;


@Service
@RequiredArgsConstructor
@Transactional
public class PostsService {

    private final IPostsRepository postsRepository;

    @Transactional(readOnly = true)
    public List<PostsResponseDTO> getAllPosts() {
        return postsRepository.findAll().stream().map(PostsResponseDTO::new).toList();
    }

    @Transactional(readOnly = true)
    public PostsResponseDTO getPost(int id) {
        return new PostsResponseDTO(find(id));
    }

    public PostsResponseDTO savePost(PostsRequestDTO request, User author) {
        Post post = new Post();
        post.setTitle(request.title().strip());
        post.setDescription(request.description().strip());
        post.setUser(author);
        return new PostsResponseDTO(postsRepository.save(post));
    }

    public PostsResponseDTO editPost(int id, PostsRequestDTO request, User caller) {
        Post post = find(id);
        OwnerCheck.requireOwnerOrAdmin(post.getUser(), caller);
        post.setTitle(request.title().strip());
        post.setDescription(request.description().strip());
        return new PostsResponseDTO(post);
    }

    public void deletePost(int id, User caller) {
        Post post = find(id);
        OwnerCheck.requireOwnerOrAdmin(post.getUser(), caller);
        postsRepository.delete(post);
    }

    private Post find(int id) {
        return postsRepository.findById(id).orElseThrow(() -> ApiException.notFound("No encontramos esa publicación"));
    }
}

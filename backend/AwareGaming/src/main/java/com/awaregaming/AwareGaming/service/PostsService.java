package com.awaregaming.AwareGaming.service;

import com.awaregaming.AwareGaming.dto.PostPageResponse;
import com.awaregaming.AwareGaming.dto.PostRequest;
import com.awaregaming.AwareGaming.dto.PostResponse;
import com.awaregaming.AwareGaming.exceptions.ApiException;
import com.awaregaming.AwareGaming.model.Enum.PostCategory;
import com.awaregaming.AwareGaming.model.Post;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.repository.ICommentRepository;
import com.awaregaming.AwareGaming.repository.IPostsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;

@Service
@RequiredArgsConstructor
@Transactional
public class PostsService {

    private static final int PAGE_SIZE = 10;

    private final IPostsRepository postsRepository;
    private final ICommentRepository commentRepository;
    private final Clock clock;

    /** @param category {@code null} para todas */
    @Transactional(readOnly = true)
    public PostPageResponse list(PostCategory category, int page, User viewer) {
        return new PostPageResponse(postsRepository.findPage(category, viewer.getIdUser(), PageRequest.of(page, PAGE_SIZE)));
    }

    @Transactional(readOnly = true)
    public PostResponse get(int id, User viewer) {
        return postsRepository.findResponse(id, viewer.getIdUser()).orElseThrow(PostsService::notFound);
    }

    public PostResponse create(PostRequest request, User author) {
        Instant now = clock.instant();
        Post post = postsRepository.saveAndFlush(Post.builder()
                .title(request.title().strip()).description(request.description().strip()).category(request.category())
                .user(author).createdAt(now).updatedAt(now)
                .build());
        return get(post.getIdPost(), author);
    }

    public PostResponse edit(int id, PostRequest request, User caller) {
        Post post = find(id);
        OwnerCheck.requireOwnerOrAdmin(post.getUser(), caller);
        post.setTitle(request.title().strip());
        post.setDescription(request.description().strip());
        post.setCategory(request.category());
        post.setUpdatedAt(clock.instant());
        postsRepository.flush();
        return get(id, caller);
    }

    /** Se va con sus comentarios y sus me gusta. */
    public void delete(int id, User caller) {
        Post post = find(id);
        OwnerCheck.requireOwnerOrAdmin(post.getUser(), caller);
        commentRepository.deleteByPost(id);
        postsRepository.delete(post);
    }

    public void like(int id, User user) {
        find(id);
        postsRepository.like(id, user.getIdUser());
    }

    public void unlike(int id, User user) {
        find(id);
        postsRepository.unlike(id, user.getIdUser());
    }

    Post find(int id) {
        return postsRepository.findById(id).orElseThrow(PostsService::notFound);
    }

    private static ApiException notFound() {
        return ApiException.notFound("No encontramos esa publicación");
    }
}

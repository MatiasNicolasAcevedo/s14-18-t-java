package com.awaregaming.AwareGaming.service;

import com.awaregaming.AwareGaming.dto.CommentRequestDto;
import com.awaregaming.AwareGaming.dto.CommentResponse;
import com.awaregaming.AwareGaming.exceptions.ApiException;
import com.awaregaming.AwareGaming.model.Comment;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.repository.ICommentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CommentService {

    private final ICommentRepository commentRepository;
    private final PostsService postsService;
    private final Clock clock;

    @Transactional(readOnly = true)
    public List<CommentResponse> list(int postId) {
        postsService.find(postId);
        return commentRepository.findVisible(postId).stream().map(CommentResponse::new).toList();
    }

    public CommentResponse add(int postId, CommentRequestDto request, User author) {
        return new CommentResponse(commentRepository.save(Comment.builder()
                .comment(request.comment().strip()).user(author).post(postsService.find(postId))
                .createdAt(clock.instant()).build()));
    }

    /** Nadie edita las palabras de otro, tampoco un ADMIN. */
    public CommentResponse edit(int id, CommentRequestDto request, User caller) {
        Comment comment = find(id);
        OwnerCheck.requireOwner(comment.getUser(), caller);
        comment.setComment(request.comment().strip());
        comment.setUpdatedAt(clock.instant());
        return new CommentResponse(comment);
    }

    /** Deja de verse, pero no se borra. */
    public void delete(int id, User caller) {
        Comment comment = find(id);
        OwnerCheck.requireOwnerOrAdmin(comment.getUser(), caller);
        comment.setDeleted(true);
    }

    private Comment find(int id) {
        return commentRepository.findById(id).filter(comment -> !comment.isDeleted())
                .orElseThrow(() -> ApiException.notFound("No encontramos ese comentario"));
    }
}

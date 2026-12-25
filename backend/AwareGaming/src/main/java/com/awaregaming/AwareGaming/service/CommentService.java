package com.awaregaming.AwareGaming.service;

import com.awaregaming.AwareGaming.dto.CommentRequestDto;
import com.awaregaming.AwareGaming.dto.CommentResponseDto;
import com.awaregaming.AwareGaming.exceptions.ApiException;
import com.awaregaming.AwareGaming.model.Comment;
import com.awaregaming.AwareGaming.model.Post;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.repository.ICommentRepository;
import com.awaregaming.AwareGaming.repository.IPostsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;


@Service
@RequiredArgsConstructor
@Transactional
public class CommentService {

    private final ICommentRepository commentRepository;
    private final IPostsRepository postsRepository;

    /** Incluye los borrados. */
    @Transactional(readOnly = true)
    public List<CommentResponseDto> getAllComments() {
        return commentRepository.findAll().stream().map(CommentResponseDto::new).toList();
    }

    @Transactional(readOnly = true)
    public List<CommentResponseDto> getActiveComments() {
        return commentRepository.findByIsDeletedFalse().stream().map(CommentResponseDto::new).toList();
    }

    @Transactional(readOnly = true)
    public CommentResponseDto getCommentById(int id) {
        return new CommentResponseDto(find(id));
    }

    public CommentResponseDto addComment(CommentRequestDto request, User author) {
        if (request.idPost() == null) {
            throw ApiException.badRequest("Falta la publicación");
        }
        Post post = postsRepository.findById(request.idPost())
                .orElseThrow(() -> ApiException.notFound("No encontramos esa publicación"));
        return new CommentResponseDto(commentRepository.save(
                new Comment(0, request.comment().strip(), author, post, false, LocalDateTime.now(), null)));
    }

    /** Nadie edita las palabras de otro, tampoco un ADMIN. */
    public CommentResponseDto updateComment(int id, CommentRequestDto request, User caller) {
        Comment comment = find(id);
        OwnerCheck.requireOwner(comment.getUser(), caller);
        comment.setComment(request.comment().strip());
        comment.setUpdatedAt(LocalDateTime.now());
        return new CommentResponseDto(comment);
    }

    public void deleteComment(int id, User caller) {
        Comment comment = find(id);
        OwnerCheck.requireOwnerOrAdmin(comment.getUser(), caller);
        comment.setDeleted(true);
        comment.setUpdatedAt(LocalDateTime.now());
    }

    private Comment find(int id) {
        return commentRepository.findById(id).filter(comment -> !comment.isDeleted())
                .orElseThrow(() -> ApiException.notFound("No encontramos ese comentario"));
    }
}

package com.awaregaming.AwareGaming.repository;

import com.awaregaming.AwareGaming.model.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ICommentRepository extends JpaRepository<Comment, Integer> {

    @Query("select c from Comment c join fetch c.user where c.post.idPost = :postId and not c.isDeleted order by c.createdAt, c.idComment")
    List<Comment> findVisible(int postId);

    @Modifying
    @Query("delete from Comment c where c.post.idPost = :postId")
    void deleteByPost(int postId);
}

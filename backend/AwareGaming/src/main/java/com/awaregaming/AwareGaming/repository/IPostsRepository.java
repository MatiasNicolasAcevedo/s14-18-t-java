package com.awaregaming.AwareGaming.repository;

import com.awaregaming.AwareGaming.dto.PostResponse;
import com.awaregaming.AwareGaming.model.Enum.PostCategory;
import com.awaregaming.AwareGaming.model.Post;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface IPostsRepository extends JpaRepository<Post, Integer> {

    String RESPONSE = """
            select new com.awaregaming.AwareGaming.dto.PostResponse(
                p.idPost, p.title, p.description, p.category, u.idUser, u.firstName, u.lastName, p.createdAt, p.updatedAt,
                (select count(c) from Comment c where c.post = p and not c.isDeleted),
                (select count(l) from PostLike l where l.id.idPost = p.idPost),
                (select count(l) from PostLike l where l.id.idPost = p.idPost and l.id.idUser = :viewer))
            from Post p join p.user u
            """;

    /** @param category {@code null} para todas */
    @Query(value = RESPONSE + "where :category is null or p.category = :category order by p.createdAt desc, p.idPost desc",
            countQuery = "select count(p) from Post p where :category is null or p.category = :category")
    Page<PostResponse> findPage(PostCategory category, int viewer, Pageable page);

    @Query(RESPONSE + "where p.idPost = :id")
    Optional<PostResponse> findResponse(int id, int viewer);

    /** Repetirlo no falla ni suma dos veces. */
    @Modifying
    @Query(value = "insert into post_like (id_post, id_user) values (:postId, :userId) on conflict do nothing", nativeQuery = true)
    void like(int postId, int userId);

    @Modifying
    @Query("delete from PostLike l where l.id.idPost = :postId and l.id.idUser = :userId")
    void unlike(int postId, int userId);
}

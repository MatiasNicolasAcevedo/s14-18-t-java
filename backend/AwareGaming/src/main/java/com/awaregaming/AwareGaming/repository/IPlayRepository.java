package com.awaregaming.AwareGaming.repository;

import com.awaregaming.AwareGaming.model.Play;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;

public interface IPlayRepository extends JpaRepository<Play, Long> {

    /** Las más nuevas primero; las de 2024, sin fecha, al final. */
    @Query("select p from Play p where p.user.idUser = :userId order by p.playedAt desc nulls last, p.id desc")
    Page<Play> findHistory(int userId, Pageable page);

    @Query("select p from Play p where p.user.idUser = :userId and p.playedAt >= :from order by p.playedAt, p.id")
    List<Play> findSince(int userId, Instant from);
}

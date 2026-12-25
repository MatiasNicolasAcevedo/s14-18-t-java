package com.awaregaming.AwareGaming.repository;

import com.awaregaming.AwareGaming.model.User;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface IUserRepository extends JpaRepository<User, Integer> {

    Optional<User> findByEmail(String email);

    /** Bloquea la fila hasta el fin de la transacción: usarlo siempre que se cambien créditos. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select u from User u where u.idUser = :id")
    Optional<User> findByIdForUpdate(int id);

    @Modifying
    @Query("update User u set u.credits = u.credits + :amount")
    void addCreditsToEveryone(int amount);

    boolean existsByEmail(String email);

    boolean existsByDni(String dni);

}

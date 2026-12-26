package com.awaregaming.AwareGaming.model;

import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class PostLike {

    @EmbeddedId
    private Id id;

    @Embeddable
    public record Id(int idPost, int idUser) {
    }
}

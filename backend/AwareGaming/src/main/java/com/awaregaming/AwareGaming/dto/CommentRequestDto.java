package com.awaregaming.AwareGaming.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;


/** {@code idPost} solo se usa al crear: un comentario no cambia de publicación. */
public record CommentRequestDto(
        @NotBlank(message = "Escribí un comentario") @Size(max = 500, message = "Usá hasta 500 caracteres") String comment,
        Integer idPost) {
}

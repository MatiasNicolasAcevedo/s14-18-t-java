package com.awaregaming.AwareGaming.dto;

import com.awaregaming.AwareGaming.validation.VisibleText;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;


/** {@code idPost} solo se usa al crear: un comentario no cambia de publicación. */
public record CommentRequestDto(
        @NotNull(message = "Escribí un comentario") @VisibleText(message = "Escribí un comentario") @Size(max = 500, message = "Usá hasta 500 caracteres") String comment,
        Integer idPost) {
}

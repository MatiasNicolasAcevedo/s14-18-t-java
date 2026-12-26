package com.awaregaming.AwareGaming.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

/** Un pedido de ayuda. Queda guardado aunque el aviso por mail no salga. */
@Entity
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SupportContact {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int idSupportContact;

    private String firstName;
    private String lastName;
    private String email;
    private String subject;
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idUser")
    private User user;

    private Instant createdAt;

    /** Cuándo salió el mail; {@code null} si no salió. */
    private Instant notifiedAt;
}

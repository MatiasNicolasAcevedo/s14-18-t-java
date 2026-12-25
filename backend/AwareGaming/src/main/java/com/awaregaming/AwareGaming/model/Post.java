package com.awaregaming.AwareGaming.model;

import com.awaregaming.AwareGaming.model.Enum.PostCategory;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "posts")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Post {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int idPost;

    private String title;

    private String description;

    @Enumerated(EnumType.STRING)
    private PostCategory category;

    private Instant createdAt;

    private Instant updatedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id_user")
    private User user;
}

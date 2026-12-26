package com.awaregaming.AwareGaming.dto;

import org.springframework.data.domain.Page;

import java.util.List;

public record PostPageResponse(List<PostResponse> posts, int page, int totalPages) {

    public PostPageResponse(Page<PostResponse> page) {
        this(page.getContent(), page.getNumber(), page.getTotalPages());
    }
}

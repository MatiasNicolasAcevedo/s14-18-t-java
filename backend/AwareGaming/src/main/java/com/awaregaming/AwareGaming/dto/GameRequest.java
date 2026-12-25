package com.awaregaming.AwareGaming.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;


public record GameRequest(
        @NotBlank @Size(max = 60) String name,
        @NotNull List<@NotBlank @Size(max = 255) String> features,
        @NotNull List<@NotBlank @Size(max = 255) String> rules) {
}

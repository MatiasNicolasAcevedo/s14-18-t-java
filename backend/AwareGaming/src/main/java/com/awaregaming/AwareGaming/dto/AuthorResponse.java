package com.awaregaming.AwareGaming.dto;

public record AuthorResponse(int id, String name) {

    public AuthorResponse(int id, String firstName, String lastName) {
        this(id, firstName + " " + lastName);
    }
}

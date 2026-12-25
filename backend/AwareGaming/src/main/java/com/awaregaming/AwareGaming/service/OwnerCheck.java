package com.awaregaming.AwareGaming.service;

import com.awaregaming.AwareGaming.model.Enum.Role;
import com.awaregaming.AwareGaming.model.User;
import org.springframework.security.access.AccessDeniedException;


final class OwnerCheck {

    private OwnerCheck() {
    }

    static void requireOwner(User owner, User caller) {
        if (owner == null || owner.getIdUser() != caller.getIdUser()) {
            throw new AccessDeniedException("No es el dueño");
        }
    }

    static void requireOwnerOrAdmin(User owner, User caller) {
        if (caller.getRole() != Role.ADMIN) {
            requireOwner(owner, caller);
        }
    }
}

package com.awaregaming.AwareGaming.model;

import com.awaregaming.AwareGaming.model.Enum.Role;
import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.DynamicUpdate;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;

@Entity
@Table(name = "\"user\"") // entre comillas porque user es una palabra reservada de PostgreSQL
@DynamicUpdate // editar el perfil no pisa los créditos de una jugada simultánea
@Builder
@Data
@AllArgsConstructor
@NoArgsConstructor
public class User implements UserDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int idUser;

    @NotEmpty(message = "El campo nombre no puede estar vacio")
    private String firstName;

    @NotEmpty(message = "El campo apellido no puede estar vacio")
    private String lastName;

    @Column(unique = true)
    @NotEmpty(message = "El campo email no puede estar vacio")
    @Email
    private String email;

    @NotEmpty(message = "El campo contraseña no puede estar vacio")
    private String password;

    @Column(unique = true)
    @NotEmpty(message = "El campo dni no puede estar vacio")
    private String dni;

    @NotNull(message = "El campo balance no puede estar vacio")
    private int credits;

    @Enumerated(EnumType.STRING)
    private Role role;
    private boolean isActive;
    @NotNull(message = "El campo edad no puede estar vacío")
    private int age;

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of((new SimpleGrantedAuthority("ROLE_" + role.name())));
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public String getPassword() {
        return this.password;
    }


    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return isActive;
    }

}

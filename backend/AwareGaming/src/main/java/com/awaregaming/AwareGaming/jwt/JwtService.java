package com.awaregaming.AwareGaming.jwt;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.DecodingException;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.WeakKeyException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import java.security.Key;
import java.time.Duration;
import java.util.Date;

/** Crea y lee los tokens de sesión. El email viaja en {@code sub} y en {@code email}. */
@Service
public class JwtService {

    private final Key key;
    private final Duration expiration;

    public JwtService(@Value("${jwt.secret}") String secret, @Value("${jwt.expiration}") Duration expiration) {
        this.key = readKey(secret);
        this.expiration = expiration;
    }

    public String getToken(UserDetails user) {
        long now = System.currentTimeMillis();
        return Jwts.builder()
                .claim("email", user.getUsername())
                .setSubject(user.getUsername())
                .setIssuedAt(new Date(now))
                .setExpiration(new Date(now + expiration.toMillis()))
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    public String getEmailFromToken(String token) {
        return Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token).getBody().getSubject();
    }

    private static Key readKey(String secret) {
        try {
            return Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
        } catch (WeakKeyException | DecodingException e) {
            throw new IllegalStateException("JWT_SECRET tiene que ser Base64 de al menos 32 bytes. Ver docs/SETUP.md", e);
        }
    }
}

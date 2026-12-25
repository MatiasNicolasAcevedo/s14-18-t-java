package com.awaregaming.AwareGaming.jwt;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.DecodingException;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.WeakKeyException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.time.Duration;
import java.util.Date;

/** Crea y lee los tokens de sesión. El email viaja en {@code sub} y en {@code email}. */
@Service
public class JwtService {

    private final SecretKey key;
    private final Duration expiration;

    public JwtService(@Value("${jwt.secret}") String secret, @Value("${jwt.expiration}") Duration expiration) {
        this.key = readKey(secret);
        this.expiration = expiration;
    }

    public String getToken(UserDetails user) {
        long now = System.currentTimeMillis();
        return Jwts.builder()
                .claim("email", user.getUsername())
                .subject(user.getUsername())
                .issuedAt(new Date(now))
                .expiration(new Date(now + expiration.toMillis()))
                .signWith(key, Jwts.SIG.HS256)
                .compact();
    }

    public String getEmailFromToken(String token) {
        return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload().getSubject();
    }

    private static SecretKey readKey(String secret) {
        try {
            return Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
        } catch (WeakKeyException | DecodingException e) {
            throw new IllegalStateException("JWT_SECRET tiene que ser Base64 de al menos 32 bytes. Ver docs/SETUP.md", e);
        }
    }
}

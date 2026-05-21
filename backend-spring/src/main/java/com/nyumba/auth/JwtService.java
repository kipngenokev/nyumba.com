package com.nyumba.auth;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;

@Service
public class JwtService {
  private final SecretKey key;

  public JwtService(@Value("${nyumba.auth-secret}") String secret) {
    this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
  }

  public String sign(SessionUser user) {
    Instant now = Instant.now();
    return Jwts.builder()
        .subject(user.id())
        .claim("role", user.role())
        .claim("name", user.name())
        .claim("email", user.email())
        .issuedAt(Date.from(now))
        .expiration(Date.from(now.plus(7, ChronoUnit.DAYS)))
        .signWith(key)
        .compact();
  }

  /** Returns the session, or null if the token is missing/invalid/expired. */
  public SessionUser parse(String token) {
    if (token == null || token.isBlank()) return null;
    try {
      Claims c = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
      String role = c.get("role", String.class);
      if (!"agent".equals(role) && !"admin".equals(role)) return null;
      return new SessionUser(c.getSubject(), role, c.get("name", String.class), c.get("email", String.class));
    } catch (Exception e) {
      return null;
    }
  }
}

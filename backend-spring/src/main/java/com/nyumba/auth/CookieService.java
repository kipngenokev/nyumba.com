package com.nyumba.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Service;

import java.time.Duration;

@Service
public class CookieService {
  public static final String NAME = "nyumba_session";
  private final boolean secure;

  public CookieService(@Value("${nyumba.cookie-secure}") boolean secure) {
    this.secure = secure;
  }

  public ResponseCookie create(String token) {
    return ResponseCookie.from(NAME, token)
        .httpOnly(true).path("/").sameSite("Lax").secure(secure)
        .maxAge(Duration.ofDays(7))
        .build();
  }

  public ResponseCookie clear() {
    return ResponseCookie.from(NAME, "")
        .httpOnly(true).path("/").sameSite("Lax").secure(secure)
        .maxAge(0)
        .build();
  }
}

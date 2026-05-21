package com.nyumba.auth;

import com.nyumba.error.ApiException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Component;

@Component
public class AuthSupport {
  private final JwtService jwt;

  public AuthSupport(JwtService jwt) { this.jwt = jwt; }

  public SessionUser read(HttpServletRequest req) {
    if (req.getCookies() == null) return null;
    for (Cookie c : req.getCookies()) {
      if (CookieService.NAME.equals(c.getName())) return jwt.parse(c.getValue());
    }
    return null;
  }

  public SessionUser require(HttpServletRequest req) {
    SessionUser u = read(req);
    if (u == null) throw new ApiException(401, "Unauthorized");
    return u;
  }

  public SessionUser requireRole(HttpServletRequest req, String role) {
    SessionUser u = require(req);
    if (!role.equals(u.role())) throw new ApiException(403, "Forbidden");
    return u;
  }
}

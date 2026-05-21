package com.nyumba.web;

import com.nyumba.auth.*;
import com.nyumba.dto.Dtos.LoginReq;
import com.nyumba.error.ApiException;
import com.nyumba.model.Agent;
import com.nyumba.service.AgentService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Tag(name = "Auth", description = "Agent login, logout and current-session lookup")
@RestController
@RequestMapping("/api/auth")
public class AuthController {
  private final AgentService agents;
  private final JwtService jwt;
  private final CookieService cookies;
  private final AuthSupport auth;

  public AuthController(AgentService agents, JwtService jwt, CookieService cookies, AuthSupport auth) {
    this.agents = agents;
    this.jwt = jwt;
    this.cookies = cookies;
    this.auth = auth;
  }

  @PostMapping("/login")
  public Map<String, Object> login(@RequestBody(required = false) LoginReq req, HttpServletResponse res) {
    String email = req == null ? null : req.email();
    String password = req == null ? null : req.password();
    Agent a = agents.authenticate(email, password);
    String token = jwt.sign(new SessionUser(a.getId(), "agent", a.getName(), a.getEmail()));
    res.addHeader(HttpHeaders.SET_COOKIE, cookies.create(token).toString());
    return Map.of("ok", true);
  }

  @PostMapping("/logout")
  public Map<String, Object> logout(HttpServletResponse res) {
    res.addHeader(HttpHeaders.SET_COOKIE, cookies.clear().toString());
    return Map.of("ok", true);
  }

  @GetMapping("/me")
  public Map<String, Object> me(HttpServletRequest req) {
    SessionUser user = auth.require(req);
    if ("agent".equals(user.role()) && agents.activeById(user.id()) == null) {
      throw new ApiException(401, "Session no longer valid.");
    }
    return Map.of("user", user);
  }
}

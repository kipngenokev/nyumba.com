package com.nyumba.web;

import com.nyumba.auth.*;
import com.nyumba.dto.Dtos.CreateAgentReq;
import com.nyumba.dto.Dtos.ManagedAgent;
import com.nyumba.dto.Dtos.PatchAgentReq;
import com.nyumba.model.Admin;
import com.nyumba.service.AdminService;
import com.nyumba.service.AgentService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Tag(name = "Admin", description = "Admin login and agent management (register, suspend, delete)")
@RestController
@RequestMapping("/api/admin")
public class AdminController {
  private final AdminService admins;
  private final AgentService agents;
  private final JwtService jwt;
  private final CookieService cookies;
  private final AuthSupport auth;

  public AdminController(AdminService admins, AgentService agents, JwtService jwt,
                         CookieService cookies, AuthSupport auth) {
    this.admins = admins;
    this.agents = agents;
    this.jwt = jwt;
    this.cookies = cookies;
    this.auth = auth;
  }

  @PostMapping("/login")
  public Map<String, Object> login(@RequestBody(required = false) com.nyumba.dto.Dtos.LoginReq req,
                                   HttpServletResponse res) {
    String email = req == null ? null : req.email();
    String password = req == null ? null : req.password();
    Admin a = admins.authenticate(email, password);
    String token = jwt.sign(new SessionUser(a.getId(), "admin", a.getName(), a.getEmail()));
    res.addHeader(HttpHeaders.SET_COOKIE, cookies.create(token).toString());
    return Map.of("ok", true);
  }

  @GetMapping("/agents")
  public List<ManagedAgent> list(HttpServletRequest req) {
    auth.requireRole(req, "admin");
    return agents.listManaged();
  }

  @PostMapping("/agents")
  public Map<String, Object> create(@RequestBody(required = false) CreateAgentReq req,
                                    HttpServletRequest httpReq) {
    SessionUser admin = auth.requireRole(httpReq, "admin");
    var agent = agents.create(req == null ? new CreateAgentReq(null, null, null, null, null) : req, admin.id());
    return Map.of("ok", true, "id", agent.getId());
  }

  @PatchMapping("/agents/{id}")
  public Map<String, Object> patch(@PathVariable String id,
                                   @RequestBody(required = false) PatchAgentReq req,
                                   HttpServletRequest httpReq) {
    auth.requireRole(httpReq, "admin");
    boolean active = req != null && Boolean.TRUE.equals(req.active());
    boolean now = agents.setActive(id, active);
    return Map.of("ok", true, "active", now);
  }

  @DeleteMapping("/agents/{id}")
  public Map<String, Object> delete(@PathVariable String id, HttpServletRequest req) {
    auth.requireRole(req, "admin");
    agents.delete(id);
    return Map.of("ok", true);
  }
}

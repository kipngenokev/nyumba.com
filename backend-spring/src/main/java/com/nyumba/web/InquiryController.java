package com.nyumba.web;

import com.nyumba.auth.AuthSupport;
import com.nyumba.auth.SessionUser;
import com.nyumba.dto.Dtos.InquiryDto;
import com.nyumba.dto.Dtos.InquiryReq;
import com.nyumba.error.ApiException;
import com.nyumba.service.InquiryService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Tag(name = "Inquiries", description = "House-seeker inquiries and the agent inbox")
@RestController
@RequestMapping("/api/inquiries")
public class InquiryController {
  private final InquiryService inquiries;
  private final AuthSupport auth;

  public InquiryController(InquiryService inquiries, AuthSupport auth) {
    this.inquiries = inquiries;
    this.auth = auth;
  }

  @PostMapping
  public Map<String, Object> create(@RequestBody(required = false) InquiryReq req) {
    if (req == null) throw new ApiException(400, "Name, email and message are required.");
    inquiries.create(req);
    return Map.of("ok", true);
  }

  @GetMapping("/mine")
  public List<InquiryDto> mine(HttpServletRequest req) {
    SessionUser u = auth.requireRole(req, "agent");
    return inquiries.forAgent(u.id());
  }

  @PatchMapping("/{id}")
  public Map<String, Object> markRead(@PathVariable String id, HttpServletRequest req) {
    SessionUser u = auth.requireRole(req, "agent");
    inquiries.markRead(id, u.id());
    return Map.of("ok", true);
  }
}

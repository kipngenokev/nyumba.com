package com.nyumba.web;

import com.nyumba.auth.AuthSupport;
import com.nyumba.dto.Dtos.MediaDto;
import com.nyumba.service.UploadService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@Tag(name = "Uploads", description = "Image/video upload (agent only)")
@RestController
@RequestMapping("/api/upload")
public class UploadController {
  private final UploadService uploads;
  private final AuthSupport auth;

  public UploadController(UploadService uploads, AuthSupport auth) {
    this.uploads = uploads;
    this.auth = auth;
  }

  @PostMapping
  public MediaDto upload(@RequestParam(value = "file", required = false) MultipartFile file,
                         HttpServletRequest req) {
    auth.requireRole(req, "agent");
    return uploads.store(file);
  }
}

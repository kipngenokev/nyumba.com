package com.nyumba.service;

import com.nyumba.error.ApiException;
import com.nyumba.model.Admin;
import com.nyumba.repo.AdminRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AdminService {
  private final AdminRepository admins;
  private final PasswordEncoder encoder;

  public AdminService(AdminRepository admins, PasswordEncoder encoder) {
    this.admins = admins;
    this.encoder = encoder;
  }

  public Admin authenticate(String email, String password) {
    if (email == null || password == null || email.isBlank() || password.isBlank()) {
      throw new ApiException(400, "Email and password are required.");
    }
    Admin admin = admins.findByEmail(email.toLowerCase()).orElse(null);
    if (admin == null || !encoder.matches(password, admin.getPasswordHash())) {
      throw new ApiException(401, "Invalid email or password.");
    }
    return admin;
  }
}

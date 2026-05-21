package com.nyumba.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "agents")
public class Agent {
  @Id private String id;
  private String name;
  @Column(unique = true) private String email;
  private String passwordHash;
  private String phone;
  private String agency;
  private String bio;
  private boolean verified = true;
  private boolean active = true;
  private Instant createdAt = Instant.now();
  private String createdById;

  public String getId() { return id; }
  public void setId(String id) { this.id = id; }
  public String getName() { return name; }
  public void setName(String name) { this.name = name; }
  public String getEmail() { return email; }
  public void setEmail(String email) { this.email = email; }
  public String getPasswordHash() { return passwordHash; }
  public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
  public String getPhone() { return phone; }
  public void setPhone(String phone) { this.phone = phone; }
  public String getAgency() { return agency; }
  public void setAgency(String agency) { this.agency = agency; }
  public String getBio() { return bio; }
  public void setBio(String bio) { this.bio = bio; }
  public boolean isVerified() { return verified; }
  public void setVerified(boolean verified) { this.verified = verified; }
  public boolean isActive() { return active; }
  public void setActive(boolean active) { this.active = active; }
  public Instant getCreatedAt() { return createdAt; }
  public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
  public String getCreatedById() { return createdById; }
  public void setCreatedById(String createdById) { this.createdById = createdById; }
}

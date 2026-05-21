package com.nyumba.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "inquiries", indexes = { @Index(columnList = "agentId") })
public class Inquiry {
  @Id private String id;
  private String name;
  private String email;
  private String phone;
  @Column(length = 2000) private String message;
  private boolean read = false;
  private Instant createdAt = Instant.now();

  @Column(name = "listingId") private String listingId;
  @Column(name = "agentId") private String agentId;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "listingId", insertable = false, updatable = false)
  private Listing listing;

  public String getId() { return id; }
  public void setId(String id) { this.id = id; }
  public String getName() { return name; }
  public void setName(String name) { this.name = name; }
  public String getEmail() { return email; }
  public void setEmail(String email) { this.email = email; }
  public String getPhone() { return phone; }
  public void setPhone(String phone) { this.phone = phone; }
  public String getMessage() { return message; }
  public void setMessage(String message) { this.message = message; }
  public boolean isRead() { return read; }
  public void setRead(boolean read) { this.read = read; }
  public Instant getCreatedAt() { return createdAt; }
  public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
  public String getListingId() { return listingId; }
  public void setListingId(String listingId) { this.listingId = listingId; }
  public String getAgentId() { return agentId; }
  public void setAgentId(String agentId) { this.agentId = agentId; }
  public Listing getListing() { return listing; }
}

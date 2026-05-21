package com.nyumba.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "listings", indexes = {
    @Index(columnList = "type"), @Index(columnList = "location"), @Index(columnList = "price")
})
public class Listing {
  @Id private String id;
  private String title;
  @Column(unique = true) private String slug;
  @Column(length = 4000) private String description;
  private String type;
  private int price;
  private String location;
  private String mapLink;
  @Column(length = 2000) private String amenities = "[]";
  private boolean available = true;
  private Instant createdAt = Instant.now();
  private Instant updatedAt = Instant.now();

  @Column(name = "agentId") private String agentId;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "agentId", insertable = false, updatable = false)
  private Agent agent;

  @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true)
  @JoinColumn(name = "listingId")
  private List<Media> media = new ArrayList<>();

  @PreUpdate void touch() { this.updatedAt = Instant.now(); }

  public String getId() { return id; }
  public void setId(String id) { this.id = id; }
  public String getTitle() { return title; }
  public void setTitle(String title) { this.title = title; }
  public String getSlug() { return slug; }
  public void setSlug(String slug) { this.slug = slug; }
  public String getDescription() { return description; }
  public void setDescription(String description) { this.description = description; }
  public String getType() { return type; }
  public void setType(String type) { this.type = type; }
  public int getPrice() { return price; }
  public void setPrice(int price) { this.price = price; }
  public String getLocation() { return location; }
  public void setLocation(String location) { this.location = location; }
  public String getMapLink() { return mapLink; }
  public void setMapLink(String mapLink) { this.mapLink = mapLink; }
  public String getAmenities() { return amenities; }
  public void setAmenities(String amenities) { this.amenities = amenities; }
  public boolean isAvailable() { return available; }
  public void setAvailable(boolean available) { this.available = available; }
  public Instant getCreatedAt() { return createdAt; }
  public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
  public Instant getUpdatedAt() { return updatedAt; }
  public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
  public String getAgentId() { return agentId; }
  public void setAgentId(String agentId) { this.agentId = agentId; }
  public Agent getAgent() { return agent; }
  public List<Media> getMedia() { return media; }
  public void setMedia(List<Media> media) { this.media = media; }
}

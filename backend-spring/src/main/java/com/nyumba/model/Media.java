package com.nyumba.model;

import jakarta.persistence.*;

@Entity
@Table(name = "media")
public class Media {
  @Id private String id;
  private String url;
  private String kind; // IMAGE | VIDEO
  // FK is owned by Listing's @JoinColumn; mirrored here read-only.
  @Column(name = "listingId", insertable = false, updatable = false) private String listingId;

  public Media() {}
  public Media(String id, String url, String kind) {
    this.id = id; this.url = url; this.kind = kind;
  }

  public String getId() { return id; }
  public void setId(String id) { this.id = id; }
  public String getUrl() { return url; }
  public void setUrl(String url) { this.url = url; }
  public String getKind() { return kind; }
  public void setKind(String kind) { this.kind = kind; }
  public String getListingId() { return listingId; }
  public void setListingId(String listingId) { this.listingId = listingId; }
}

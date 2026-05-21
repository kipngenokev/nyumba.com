package com.nyumba.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.Instant;
import java.util.List;

/** Response + request shapes, matching the previous Node API exactly. */
public final class Dtos {
  private Dtos() {}

  // ---------- shared ----------
  public record MediaDto(String url, String kind) {}

  // ---------- listing responses ----------
  public record ListingCard(
      String id, String slug, String title, String type, int price,
      String location, boolean available, List<MediaDto> media) {}

  public record AgentBrief(String name, String agency, String phone, boolean verified) {}

  public record ListingDetail(
      String id, String slug, String title, String type, int price, String location,
      boolean available, List<MediaDto> media,
      String description, String mapLink, String amenities, AgentBrief agent) {}

  public record InquiryCount(int inquiries) {}

  public record AgentListing(
      String id, String slug, String title, String type, int price,
      String location, boolean available, List<MediaDto> media,
      @JsonProperty("_count") InquiryCount count) {}

  public record SlugDto(String slug, Instant updatedAt) {}

  // ---------- admin / agent management ----------
  public record AgentCount(int listings, int inquiries) {}

  public record ManagedAgent(
      String id, String name, String email, String phone, String agency,
      boolean verified, boolean active, Instant createdAt,
      @JsonProperty("_count") AgentCount count) {}

  // ---------- inquiries ----------
  public record ListingRef(String title, String slug) {}

  public record InquiryDto(
      String id, String name, String email, String phone, String message,
      boolean read, Instant createdAt, ListingRef listing) {}

  // ---------- requests ----------
  public record LoginReq(String email, String password) {}

  public record CreateAgentReq(String name, String email, String phone, String agency, String password) {}

  public record PatchAgentReq(Boolean active) {}

  public record MediaInput(String url, String kind) {}

  public record CreateListingReq(
      String title, String description, String type, Integer price, String location,
      String mapLink, List<String> amenities, List<MediaInput> media) {}

  public record UpdateListingReq(
      String title, String description, String type, Integer price, String location,
      String mapLink, List<String> amenities, Boolean available, List<MediaInput> media) {}

  public record InquiryReq(String listingId, String name, String email, String phone, String message) {}
}

package com.nyumba.web;

import com.nyumba.auth.AuthSupport;
import com.nyumba.auth.SessionUser;
import com.nyumba.dto.Dtos.*;
import com.nyumba.error.ApiException;
import com.nyumba.model.Listing;
import com.nyumba.service.ListingService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Tag(name = "Listings", description = "Public search/detail and agent-owned listing management")
@RestController
@RequestMapping("/api/listings")
public class ListingController {
  private final ListingService listings;
  private final AuthSupport auth;

  public ListingController(ListingService listings, AuthSupport auth) {
    this.listings = listings;
    this.auth = auth;
  }

  @GetMapping("/recent")
  public List<ListingCard> recent(@RequestParam(defaultValue = "6") int take) {
    return listings.recent(take);
  }

  @GetMapping("/slugs")
  public List<SlugDto> slugs() {
    return listings.allSlugs();
  }

  @GetMapping("/by-slug/{slug}")
  public ListingDetail bySlug(@PathVariable String slug) {
    ListingDetail d = listings.bySlug(slug);
    if (d == null) throw new ApiException(404, "Listing not found.");
    return d;
  }

  @GetMapping("/mine")
  public List<AgentListing> mine(HttpServletRequest req) {
    SessionUser u = auth.requireRole(req, "agent");
    return listings.forAgent(u.id());
  }

  @GetMapping("/mine/{id}")
  public ListingDetail mineOne(@PathVariable String id, HttpServletRequest req) {
    SessionUser u = auth.requireRole(req, "agent");
    ListingDetail d = listings.ownerById(id, u.id());
    if (d == null) throw new ApiException(404, "Not found");
    return d;
  }

  @GetMapping
  public List<ListingCard> search(@RequestParam(required = false) String q,
                                  @RequestParam(required = false) String type,
                                  @RequestParam(required = false) Integer maxPrice) {
    return listings.search(q, type, maxPrice);
  }

  @PostMapping
  public Map<String, Object> create(@RequestBody(required = false) CreateListingReq req,
                                    HttpServletRequest httpReq) {
    SessionUser u = auth.requireRole(httpReq, "agent");
    if (req == null) throw new ApiException(400, "Title, description, type and location are required.");
    Listing l = listings.create(req, u.id());
    return Map.of("ok", true, "slug", l.getSlug(), "id", l.getId());
  }

  @PatchMapping("/{id}")
  public Map<String, Object> update(@PathVariable String id,
                                    @RequestBody(required = false) UpdateListingReq req,
                                    HttpServletRequest httpReq) {
    SessionUser u = auth.requireRole(httpReq, "agent");
    UpdateListingReq body = req == null
        ? new UpdateListingReq(null, null, null, null, null, null, null, null, null) : req;
    listings.update(id, u.id(), body);
    return Map.of("ok", true);
  }

  @DeleteMapping("/{id}")
  public Map<String, Object> delete(@PathVariable String id, HttpServletRequest req) {
    SessionUser u = auth.requireRole(req, "agent");
    listings.delete(id, u.id());
    return Map.of("ok", true);
  }
}

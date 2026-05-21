package com.nyumba.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.nyumba.dto.Dtos.*;
import com.nyumba.error.ApiException;
import com.nyumba.model.Agent;
import com.nyumba.model.Listing;
import com.nyumba.model.Media;
import com.nyumba.repo.InquiryRepository;
import com.nyumba.repo.ListingRepository;
import com.nyumba.util.Ids;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
public class ListingService {
  private static final Set<String> VALID_TYPES =
      Set.of("BEDSITTER", "STUDIO", "ONE_BR", "TWO_BR", "THREE_BR", "MAISONETTE");

  private final ListingRepository listings;
  private final InquiryRepository inquiries;
  private final ObjectMapper json;

  public ListingService(ListingRepository listings, InquiryRepository inquiries, ObjectMapper json) {
    this.listings = listings;
    this.inquiries = inquiries;
    this.json = json;
  }

  // ---------- reads ----------
  @Transactional(readOnly = true)
  public List<ListingCard> search(String q, String type, Integer maxPrice) {
    String qn = (q == null || q.isBlank()) ? null : q;
    String tn = (type == null || type.isBlank()) ? null : type;
    return listings.search(tn, qn, maxPrice).stream().map(this::toCard).toList();
  }

  @Transactional(readOnly = true)
  public List<ListingCard> recent(int take) {
    return listings.findByAvailableTrueOrderByCreatedAtDesc(PageRequest.of(0, Math.max(1, take)))
        .stream().map(this::toCard).toList();
  }

  @Transactional(readOnly = true)
  public ListingDetail bySlug(String slug) {
    Listing l = listings.findBySlug(slug).orElse(null);
    return l == null ? null : toDetail(l);
  }

  @Transactional(readOnly = true)
  public List<AgentListing> forAgent(String agentId) {
    return listings.findByAgentIdOrderByCreatedAtDesc(agentId).stream().map(l -> new AgentListing(
        l.getId(), l.getSlug(), l.getTitle(), l.getType(), l.getPrice(), l.getLocation(),
        l.isAvailable(), mediaDtos(l),
        new InquiryCount((int) inquiries.countByListingId(l.getId()))
    )).toList();
  }

  @Transactional(readOnly = true)
  public ListingDetail ownerById(String id, String agentId) {
    Listing l = listings.findByIdAndAgentId(id, agentId).orElse(null);
    return l == null ? null : toDetail(l);
  }

  @Transactional(readOnly = true)
  public List<SlugDto> allSlugs() {
    return listings.findAll().stream().map(l -> new SlugDto(l.getSlug(), l.getUpdatedAt())).toList();
  }

  // ---------- writes ----------
  @Transactional
  public Listing create(CreateListingReq r, String agentId) {
    if (isBlank(r.title()) || isBlank(r.description()) || isBlank(r.type()) || isBlank(r.location())) {
      throw new ApiException(400, "Title, description, type and location are required.");
    }
    if (!VALID_TYPES.contains(r.type())) throw new ApiException(400, "Invalid house type.");
    if (r.price() == null || r.price() <= 0) throw new ApiException(400, "Enter a valid monthly price.");

    Listing l = new Listing();
    l.setId(Ids.newId());
    l.setTitle(r.title());
    l.setSlug(Ids.uniqueSlug(r.title()));
    l.setDescription(r.description());
    l.setType(r.type());
    l.setPrice(r.price());
    l.setLocation(r.location());
    l.setMapLink(isBlank(r.mapLink()) ? null : r.mapLink());
    l.setAmenities(writeAmenities(r.amenities()));
    l.setAgentId(agentId);
    l.setAvailable(true);
    applyMedia(l, r.media());
    return listings.save(l);
  }

  @Transactional
  public Listing update(String id, String agentId, UpdateListingReq r) {
    Listing l = listings.findByIdAndAgentId(id, agentId)
        .orElseThrow(() -> new ApiException(404, "Not found"));

    if (notBlank(r.title())) l.setTitle(r.title().trim());
    if (notBlank(r.description())) l.setDescription(r.description());
    if (notBlank(r.location())) l.setLocation(r.location());
    if (r.available() != null) l.setAvailable(r.available());
    if (r.mapLink() != null) l.setMapLink(r.mapLink().isBlank() ? null : r.mapLink());
    if (r.amenities() != null) l.setAmenities(writeAmenities(r.amenities()));
    if (notBlank(r.type()) && VALID_TYPES.contains(r.type())) l.setType(r.type());
    if (r.price() != null) {
      if (r.price() <= 0) throw new ApiException(400, "Enter a valid monthly price.");
      l.setPrice(r.price());
    }
    if (r.media() != null) {
      l.getMedia().clear(); // orphanRemoval deletes the old rows
      applyMedia(l, r.media());
    }
    return listings.save(l);
  }

  @Transactional
  public void delete(String id, String agentId) {
    Listing l = listings.findByIdAndAgentId(id, agentId)
        .orElseThrow(() -> new ApiException(404, "Not found"));
    listings.delete(l);
  }

  // ---------- mapping ----------
  private List<MediaDto> mediaDtos(Listing l) {
    return l.getMedia().stream().map(m -> new MediaDto(m.getUrl(), m.getKind())).toList();
  }

  private ListingCard toCard(Listing l) {
    return new ListingCard(l.getId(), l.getSlug(), l.getTitle(), l.getType(), l.getPrice(),
        l.getLocation(), l.isAvailable(), mediaDtos(l));
  }

  private ListingDetail toDetail(Listing l) {
    Agent a = l.getAgent();
    AgentBrief brief = a == null ? null
        : new AgentBrief(a.getName(), a.getAgency(), a.getPhone(), a.isVerified());
    return new ListingDetail(l.getId(), l.getSlug(), l.getTitle(), l.getType(), l.getPrice(),
        l.getLocation(), l.isAvailable(), mediaDtos(l),
        l.getDescription(), l.getMapLink(), l.getAmenities(), brief);
  }

  private void applyMedia(Listing l, List<MediaInput> media) {
    if (media == null) return;
    for (MediaInput m : media) {
      if (m == null || m.url() == null || m.kind() == null) continue;
      l.getMedia().add(new Media(Ids.newId(), m.url(), m.kind()));
    }
  }

  private String writeAmenities(List<String> amenities) {
    try {
      return json.writeValueAsString(amenities == null ? List.of() : amenities);
    } catch (Exception e) {
      return "[]";
    }
  }

  private static boolean isBlank(String s) { return s == null || s.isBlank(); }
  private static boolean notBlank(String s) { return s != null && !s.isBlank(); }
}

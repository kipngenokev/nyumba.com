package com.nyumba.service;

import com.nyumba.dto.Dtos.*;
import com.nyumba.error.ApiException;
import com.nyumba.model.Inquiry;
import com.nyumba.model.Listing;
import com.nyumba.repo.InquiryRepository;
import com.nyumba.repo.ListingRepository;
import com.nyumba.util.Ids;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class InquiryService {
  private final InquiryRepository inquiries;
  private final ListingRepository listings;

  public InquiryService(InquiryRepository inquiries, ListingRepository listings) {
    this.inquiries = inquiries;
    this.listings = listings;
  }

  @Transactional
  public void create(InquiryReq r) {
    if (isBlank(r.listingId()) || isBlank(r.name()) || isBlank(r.email()) || isBlank(r.message())) {
      throw new ApiException(400, "Name, email and message are required.");
    }
    Listing l = listings.findById(r.listingId()).orElse(null);
    if (l == null) throw new ApiException(404, "Listing not found.");

    Inquiry iq = new Inquiry();
    iq.setId(Ids.newId());
    iq.setListingId(l.getId());
    iq.setAgentId(l.getAgentId());
    iq.setName(clip(r.name(), 120));
    iq.setEmail(clip(r.email(), 160));
    iq.setPhone(isBlank(r.phone()) ? null : clip(r.phone(), 40));
    iq.setMessage(clip(r.message(), 2000));
    inquiries.save(iq);
  }

  @Transactional(readOnly = true)
  public List<InquiryDto> forAgent(String agentId) {
    return inquiries.findByAgentIdOrderByCreatedAtDesc(agentId, PageRequest.of(0, 30)).stream()
        .map(iq -> {
          Listing l = iq.getListing();
          ListingRef ref = l == null ? new ListingRef("", "") : new ListingRef(l.getTitle(), l.getSlug());
          return new InquiryDto(iq.getId(), iq.getName(), iq.getEmail(), iq.getPhone(),
              iq.getMessage(), iq.isRead(), iq.getCreatedAt(), ref);
        }).toList();
  }

  @Transactional
  public void markRead(String id, String agentId) {
    Inquiry iq = inquiries.findById(id).orElse(null);
    if (iq == null || !agentId.equals(iq.getAgentId())) throw new ApiException(404, "Not found");
    iq.setRead(true);
    inquiries.save(iq);
  }

  private static boolean isBlank(String s) { return s == null || s.isBlank(); }
  private static String clip(String s, int max) { return s.length() > max ? s.substring(0, max) : s; }
}

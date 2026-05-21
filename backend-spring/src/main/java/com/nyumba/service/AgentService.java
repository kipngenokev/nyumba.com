package com.nyumba.service;

import com.nyumba.dto.Dtos.*;
import com.nyumba.error.ApiException;
import com.nyumba.model.Agent;
import com.nyumba.model.Listing;
import com.nyumba.repo.AgentRepository;
import com.nyumba.repo.InquiryRepository;
import com.nyumba.repo.ListingRepository;
import com.nyumba.util.Ids;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AgentService {
  private final AgentRepository agents;
  private final ListingRepository listings;
  private final InquiryRepository inquiries;
  private final PasswordEncoder encoder;

  public AgentService(AgentRepository agents, ListingRepository listings,
                      InquiryRepository inquiries, PasswordEncoder encoder) {
    this.agents = agents;
    this.listings = listings;
    this.inquiries = inquiries;
    this.encoder = encoder;
  }

  @Transactional
  public Agent create(CreateAgentReq r, String createdById) {
    if (isBlank(r.name()) || isBlank(r.email()) || isBlank(r.phone()) || isBlank(r.password())) {
      throw new ApiException(400, "Name, email, phone and password are required.");
    }
    if (r.password().length() < 6) {
      throw new ApiException(400, "Password must be at least 6 characters.");
    }
    String email = r.email().toLowerCase();
    if (agents.existsByEmail(email)) {
      throw new ApiException(409, "An agent with that email already exists.");
    }
    Agent a = new Agent();
    a.setId(Ids.newId());
    a.setName(r.name());
    a.setEmail(email);
    a.setPhone(r.phone());
    a.setAgency(isBlank(r.agency()) ? null : r.agency());
    a.setPasswordHash(encoder.encode(r.password()));
    a.setVerified(true);
    a.setActive(true);
    a.setCreatedById(createdById);
    return agents.save(a);
  }

  public Agent authenticate(String email, String password) {
    if (email == null || password == null || email.isBlank() || password.isBlank()) {
      throw new ApiException(400, "Email and password are required.");
    }
    Agent agent = agents.findByEmail(email.toLowerCase()).orElse(null);
    if (agent == null || !encoder.matches(password, agent.getPasswordHash())) {
      throw new ApiException(401, "Invalid email or password.");
    }
    if (!agent.isActive()) {
      throw new ApiException(403, "This account has been suspended. Contact a Nyumba administrator.");
    }
    return agent;
  }

  public Agent activeById(String id) {
    return agents.findById(id).filter(Agent::isActive).orElse(null);
  }

  @Transactional(readOnly = true)
  public List<ManagedAgent> listManaged() {
    return agents.findAllByOrderByCreatedAtDesc().stream().map(a -> new ManagedAgent(
        a.getId(), a.getName(), a.getEmail(), a.getPhone(), a.getAgency(),
        a.isVerified(), a.isActive(), a.getCreatedAt(),
        new AgentCount((int) listings.countByAgentId(a.getId()), (int) inquiries.countByAgentId(a.getId()))
    )).toList();
  }

  @Transactional
  public boolean setActive(String id, boolean active) {
    Agent a = agents.findById(id).orElseThrow(() -> new ApiException(404, "Agent not found."));
    a.setActive(active);
    agents.save(a);
    return active;
  }

  @Transactional
  public void delete(String id) {
    Agent a = agents.findById(id).orElseThrow(() -> new ApiException(404, "Agent not found."));
    // Remove dependents first (Prisma used ON DELETE CASCADE).
    inquiries.deleteByAgentId(id);
    List<Listing> owned = listings.findByAgentIdOrderByCreatedAtDesc(id);
    listings.deleteAll(owned); // cascades media via orphanRemoval
    agents.delete(a);
  }

  private static boolean isBlank(String s) { return s == null || s.isBlank(); }
}

package com.nyumba.repo;

import com.nyumba.model.Inquiry;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

public interface InquiryRepository extends JpaRepository<Inquiry, String> {
  List<Inquiry> findByAgentIdOrderByCreatedAtDesc(String agentId, Pageable pageable);
  long countByAgentId(String agentId);
  long countByListingId(String listingId);

  @Transactional
  long deleteByAgentId(String agentId);
}

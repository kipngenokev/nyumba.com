package com.nyumba.repo;

import com.nyumba.model.Listing;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ListingRepository extends JpaRepository<Listing, String> {

  Optional<Listing> findBySlug(String slug);

  Optional<Listing> findByIdAndAgentId(String id, String agentId);

  List<Listing> findByAvailableTrueOrderByCreatedAtDesc(Pageable pageable);

  List<Listing> findByAgentIdOrderByCreatedAtDesc(String agentId);

  long countByAgentId(String agentId);

  @Query("""
      select l from Listing l
      where (:type is null or l.type = :type)
        and (:q is null or lower(l.location) like lower(concat('%', :q, '%')))
        and (:maxPrice is null or l.price <= :maxPrice)
      order by l.available desc, l.createdAt desc
      """)
  List<Listing> search(@Param("type") String type,
                       @Param("q") String q,
                       @Param("maxPrice") Integer maxPrice);
}

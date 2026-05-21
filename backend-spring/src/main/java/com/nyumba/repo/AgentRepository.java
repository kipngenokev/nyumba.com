package com.nyumba.repo;

import com.nyumba.model.Agent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface AgentRepository extends JpaRepository<Agent, String> {
  Optional<Agent> findByEmail(String email);
  boolean existsByEmail(String email);
  List<Agent> findAllByOrderByCreatedAtDesc();
}

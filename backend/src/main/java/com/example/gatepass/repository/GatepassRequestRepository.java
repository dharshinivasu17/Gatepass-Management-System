package com.example.gatepass.repository;

import com.example.gatepass.entity.GatepassRequest;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GatepassRequestRepository extends JpaRepository<GatepassRequest, Long> {
}

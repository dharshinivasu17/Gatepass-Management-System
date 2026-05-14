package com.example.gatepass.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "approvals")
@Getter
@Setter
@NoArgsConstructor
public class Approval {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "gatepass_request_id", nullable = false)
    private GatepassRequest gatepassRequest;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User approver;
    @Column(nullable = false)
    private String role;
    @Column(nullable = false)
    private String status; // approved, rejected
    private String comments;
    private LocalDateTime timestamp;
    @PrePersist
    protected void onApprove() {
        timestamp = LocalDateTime.now();
    }
}

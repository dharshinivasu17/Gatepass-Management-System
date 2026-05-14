package com.example.gatepass.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "gatepass_requests")
@Getter
@Setter
@NoArgsConstructor
public class GatepassRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @Column(nullable = false)
    private String purpose;

    private String nativePlace;

    @Column(nullable = false)
    private LocalDateTime outDateTime;

    @Column(nullable = false)
    private LocalDateTime inDateTime;

    @Column(nullable = false)
    private String passType; // casual, emergency

    @Column(nullable = false)
    private String status; // pending_advisor, pending_hod, pending_principal, pending_warden, pending_deputy_warden, approved, rejected

    private LocalDateTime createdAt;
    
    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String qrCodeData; // Base64 encoded or string representation of QR code

    @OneToMany(mappedBy = "gatepassRequest", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Approval> approvals = new ArrayList<>();

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}

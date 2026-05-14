package com.example.gatepass.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String rollNo;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String role; // student, advisor, hod, principal, warden, deputy_warden, security

    private String hostel; // G, BH1, BH2, BH3, dayscholar
    private String department;
    private String roomNo;
    private String parentPhone;
}

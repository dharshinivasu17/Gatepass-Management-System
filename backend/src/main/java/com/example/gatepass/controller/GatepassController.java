package com.example.gatepass.controller;

import com.example.gatepass.dto.GatepassRequestDto;

import com.example.gatepass.service.GatepassService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/gatepass")
@RequiredArgsConstructor
public class GatepassController {

    private final GatepassService gatepassService;

    @PostMapping("/request")
    public ResponseEntity<?> createRequest(@RequestBody GatepassRequestDto dto) {
        try {
            return ResponseEntity.ok(gatepassService.createPass(dto));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<?> approveRequest(
            @PathVariable Long id,
            @RequestParam String approverRollNo,
            @RequestParam String role,
            @RequestParam String status,
            @RequestParam(required = false) String comment) {
        try {
            return ResponseEntity.ok(gatepassService.approvePass(id, approverRollNo, role, status, comment));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getRequest(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(gatepassService.getPass(id));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
}

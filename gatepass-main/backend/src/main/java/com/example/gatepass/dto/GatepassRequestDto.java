package com.example.gatepass.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class GatepassRequestDto {
    private String rollNo;
    private String purpose;
    private String nativePlace;
    private LocalDateTime outDateTime;
    private LocalDateTime inDateTime;
    private String passType;
}
package com.civicconnect.backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Complaint {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String email;
    private String department;
    private String description;

    private Double lat;
    private Double lng;

    private String status; // OPEN, IN_PROGRESS, RESOLVED
    private String remarks;

    private LocalDateTime createdAt;
}

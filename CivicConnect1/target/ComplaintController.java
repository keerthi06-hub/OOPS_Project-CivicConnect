package com.civicconnect.backend.controller;

import com.civicconnect.backend.model.Complaint;
import com.civicconnect.backend.repository.ComplaintRepository;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/complaints")
@CrossOrigin(origins = "*")
public class ComplaintController {

    private final ComplaintRepository repository;

    public ComplaintController(ComplaintRepository repository) {
        this.repository = repository;
    }

    // Get all complaints
    @GetMapping
    public List<Complaint> getAll() {
        return repository.findAll();
    }

    // Get fixed complaints
    @GetMapping("/fixed")
    public List<Complaint> getFixed() {
        return repository.findByStatus("RESOLVED");
    }

    // Add new complaint
    @PostMapping
    public Complaint addComplaint(@RequestBody Complaint complaint) {
        complaint.setStatus("OPEN");
        complaint.setCreatedAt(LocalDateTime.now());
        return repository.save(complaint);
    }

    // Update complaint status
    @PutMapping("/{id}/status")
    public Complaint updateStatus(@PathVariable Long id, @RequestParam String status) {
        Complaint c = repository.findById(id).orElseThrow();
        c.setStatus(status);
        return repository.save(c);
    }

    // Delete complaint (optional)
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        repository.deleteById(id);
    }
}

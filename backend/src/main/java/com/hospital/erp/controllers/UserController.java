package com.hospital.erp.controllers;
import com.hospital.erp.models.User;
import com.hospital.erp.repositories.UserRepository;
import com.hospital.erp.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.*;
import java.util.stream.Collectors;

@RestController @RequestMapping("/api/users") @RequiredArgsConstructor
public class UserController {
    private final UserRepository userRepo;
    private final PasswordEncoder encoder;

    @GetMapping
    public ResponseEntity<?> getAll(@RequestParam(required=false) String search,
                                    @RequestParam(required=false) String role) {
        List<User> users = userRepo.findAll();
        if (search != null && !search.isBlank()) {
            String q = search.toLowerCase();
            users = users.stream().filter(u ->
                u.getFullName().toLowerCase().contains(q) ||
                u.getUsername().toLowerCase().contains(q) ||
                (u.getEmail() != null && u.getEmail().toLowerCase().contains(q))
            ).collect(Collectors.toList());
        }
        if (role != null && !role.isBlank()) {
            try {
                User.Role r = User.Role.valueOf(role);
                users = users.stream().filter(u -> u.getRole() == r).collect(Collectors.toList());
            } catch (IllegalArgumentException ignored) {}
        }
        // Don't send passwords
        users.forEach(u -> u.setPassword("[hidden]"));
        return ResponseEntity.ok(users);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        User u = userRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not found: "+id));
        u.setPassword("[hidden]");
        return ResponseEntity.ok(u);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody User updated) {
        User u = userRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not found: "+id));
        if (updated.getFullName() != null) u.setFullName(updated.getFullName());
        if (updated.getEmail() != null) u.setEmail(updated.getEmail());
        if (updated.getRole() != null) u.setRole(updated.getRole());
        if (updated.getPassword() != null && !updated.getPassword().equals("[hidden]"))
            u.setPassword(encoder.encode(updated.getPassword()));
        User saved = userRepo.save(u);
        saved.setPassword("[hidden]");
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}/toggle")
    public ResponseEntity<?> toggle(@PathVariable Long id) {
        User u = userRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not found: "+id));
        u.setIsActive(!Boolean.TRUE.equals(u.getIsActive()));
        userRepo.save(u);
        return ResponseEntity.ok(Map.of("message", "Status toggled", "active", u.getIsActive()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        userRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("message","Deleted"));
    }
}

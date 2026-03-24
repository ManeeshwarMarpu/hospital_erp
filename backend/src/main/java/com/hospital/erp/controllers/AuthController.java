package com.hospital.erp.controllers;
import com.hospital.erp.models.User;
import com.hospital.erp.repositories.UserRepository;
import com.hospital.erp.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.*;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import org.springframework.transaction.annotation.Transactional; 
@RestController @RequestMapping("/api/auth") @RequiredArgsConstructor
// @Transactional
public class AuthController {
    private final AuthenticationManager authManager;
    private final UserDetailsService userDetailsService;
    private final JwtUtil jwtUtil;
    private final UserRepository userRepo;
    private final PasswordEncoder encoder;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String,String> req) {
        try {
            authManager.authenticate(new UsernamePasswordAuthenticationToken(req.get("username"), req.get("password")));
            UserDetails ud = userDetailsService.loadUserByUsername(req.get("username"));
            String token = jwtUtil.generateToken(ud);
            User user = userRepo.findByUsername(req.get("username")).orElseThrow();
            return ResponseEntity.ok(Map.of("token", token, "username", user.getUsername(),
                "fullName", user.getFullName(), "role", user.getRole(), "email", user.getEmail()));
        } catch (BadCredentialsException e) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid username or password"));
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        if (userRepo.existsByUsername(user.getUsername()))
            return ResponseEntity.badRequest().body(Map.of("error", "Username already exists"));
        if (userRepo.existsByEmail(user.getEmail()))
            return ResponseEntity.badRequest().body(Map.of("error", "Email already exists"));
        user.setPassword(encoder.encode(user.getPassword()));
        return ResponseEntity.ok(userRepo.save(user));
    }
    @GetMapping("/debug/{username}")
public ResponseEntity<?> debug(@PathVariable String username) {
    User user = userRepo.findByUsername(username).orElseThrow();
    boolean matches = encoder.matches("Admin@123", user.getPassword());

    return ResponseEntity.ok(Map.of(
        "username", user.getUsername(),
        "email", user.getEmail(),
        "role", user.getRole().name(),
        "isActive", user.getIsActive(),
        "passwordMatchesAdmin123", matches
    ));
}
    @GetMapping("/me")
    public ResponseEntity<?> me(@RequestHeader("Authorization") String bearer) {
        String token = bearer.startsWith("Bearer ") ? bearer.substring(7) : bearer;
        String username = jwtUtil.extractUsername(token);
        return userRepo.findByUsername(username)
            .map(u -> ResponseEntity.ok(Map.of("username",u.getUsername(),"fullName",u.getFullName(),"role",u.getRole(),"email",u.getEmail())))
            .orElse(ResponseEntity.notFound().build());
    }
}

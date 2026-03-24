package com.hospital.erp.config;

import com.hospital.erp.models.User;
import com.hospital.erp.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

/**
 * Runs at startup — ensures all demo accounts exist with correct
 * roles and password. Safe to run multiple times (upsert logic).
 */
@Configuration
@RequiredArgsConstructor
public class AdminPasswordReset {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    // All demo accounts — password is Admin@123 for every one
    private static final List<String[]> SEED_USERS = List.of(
        // { username, fullName, email, role }
        new String[]{ "admin",         "System Administrator", "admin@medcore.com",        "ADMIN"         },
        new String[]{ "dr.chen",       "Dr. Helen Chen",       "hchen@medcore.com",        "DOCTOR"        },
        new String[]{ "dr.patel",      "Dr. Raj Patel",        "rpatel@medcore.com",       "DOCTOR"        },
        new String[]{ "dr.rodriguez",  "Dr. Maria Rodriguez",  "mrodriguez@medcore.com",   "DOCTOR"        },
        new String[]{ "dr.kim",        "Dr. James Kim",        "jkim@medcore.com",         "DOCTOR"        },
        new String[]{ "dr.sharma",     "Dr. Priya Sharma",     "psharma@medcore.com",      "DOCTOR"        },
        new String[]{ "dr.thompson",   "Dr. Alex Thompson",    "athompson@medcore.com",    "DOCTOR"        },
        new String[]{ "receptionist",  "Sara Reception",       "reception@medcore.com",    "RECEPTIONIST"  },
        new String[]{ "pharmacist",    "Mike Pharmacist",      "pharma@medcore.com",       "PHARMACIST"    },
        new String[]{ "billing",       "Tom Billing",          "billing@medcore.com",      "BILLING_STAFF" },
        new String[]{ "lab",           "Lisa Lab",             "lab@medcore.com",          "LAB_STAFF"     },
        // Legacy usernames from old seed — keep them working too
        new String[]{ "pharmacist1",   "John Pharmacy",        "pharmacy@medcore.com",     "PHARMACIST"    },
        new String[]{ "staff1",        "Jane Staff",           "staff@medcore.com",        "RECEPTIONIST"  }
    );

    @Bean
    CommandLineRunner seedAllUsers() {
        return args -> {
            String encodedPassword = passwordEncoder.encode("Admin@123");

            for (String[] u : SEED_USERS) {
                String username = u[0];
                String fullName = u[1];
                String email    = u[2];
                User.Role role  = User.Role.valueOf(u[3]);

                User existing = userRepository.findByUsername(username).orElse(null);

                if (existing == null) {
                    // Create new user
                    User newUser = User.builder()
                        .username(username)
                        .fullName(fullName)
                        .email(email)
                        .password(encodedPassword)
                        .role(role)
                        .isActive(true)
                        .build();
                    userRepository.save(newUser);
                    System.out.println("[Seeder] Created user: " + username + " (" + role + ")");
                } else {
                    // Update existing: fix password + role (handles old STAFF role migration)
                    existing.setPassword(encodedPassword);
                    existing.setRole(role);
                    existing.setIsActive(true);
                    if (existing.getFullName() == null || existing.getFullName().isBlank())
                        existing.setFullName(fullName);
                    userRepository.save(existing);
                    System.out.println("[Seeder] Updated user: " + username + " (" + role + ")");
                }
            }

            System.out.println("[Seeder] All users ready. Password for all: Admin@123");
        };
    }
}

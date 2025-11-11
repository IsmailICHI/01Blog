package com.example.demo.controllers;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.demo.model.Users;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.JwtService;
import com.example.demo.service.UserService;

import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:4200", allowCredentials = "true", allowedHeaders = { "Authorization",
        "Content-Type" }) // No need for allowCredentials now
public class AuthController {

    private final UserService userService;
    private final UserRepository userRepo;
    private final JwtService jwtService;

    public AuthController(UserService userService, JwtService jwtService, UserRepository userRepo) {
        this.userService = userService;
        this.jwtService = jwtService;
        this.userRepo = userRepo;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(
            @RequestParam("username") String username,
            @RequestParam("email") String email,
            @RequestParam("password") String password,
            @RequestParam("file") MultipartFile profilePicture) {

        Users user = new Users();
        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(password);
        user.setRole("user");
        user.setStatus("active");
        try {
            Users newUser = userService.register(user, profilePicture);
            return ResponseEntity.ok(Map.of("user", newUser));
        } catch (IOException e) {
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Users user) {
        System.out.println("Login request from: " + user.getUsername());

        Optional<Users> res = userService.login(user.getUsername(), user.getPassword());

        if (res.isEmpty()) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
        }

        // String jwt = jwtService.generateToken(res.get().getUsername());
        String jwt = jwtService.generateToken(res.get().getUsername(), res.get().getRole());
        boolean isAdmin = res.get().getRole().equalsIgnoreCase("admin");
        return ResponseEntity.ok(Map.of("token", jwt, "isAdmin", isAdmin));
        // List<Users> users = userService.findByRoleAdmin(user.getUsername());
        // boolean isAdmin = false;
        // for (Users admin : users) {
        // System.out.println("user is ===========> \n" + admin.getUsername());
        // System.out.println("role is ===========> \n" + admin.getRole());
        // if (admin.getRole().equalsIgnoreCase("admin")) {
        // isAdmin = true;
        // }
        // System.out.println(isAdmin);
        // }
        // // ✅ Send token directly in response body
        // return ResponseEntity.ok(Map.of("token", jwt, "Admin", isAdmin));
    }

    @GetMapping("/profile/{username}")
    public ResponseEntity<?> getCurrentUser(HttpServletRequest request,
            @PathVariable(required = false) String username) {
        String header = request.getHeader("Authorization");

        if (header == null || !header.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Authorization header missing or invalid");
        }

        // Extract JWT token
        String token = header.substring(7); // remove "Bearer "

        String usernameCurr = "";
        try {
            System.out.println("========query USER=========\n\n" + username);

            if (username == null || username.equalsIgnoreCase("Me")) {
                // No user query param or 'Me' means current user
                usernameCurr = jwtService.extractUsername(token);
            } else {
                // Specific user requested
                usernameCurr = username;
            }

            System.out.println("========fetched USER=========\n\n" + usernameCurr);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid token");
        }

        Optional<Users> users = userRepo.findByUsername(usernameCurr);

        if (users == null || users.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
        }

        Map<String, Object> userData = new HashMap<>();
        // for (Users user : users) {
        userData.put("username", users.get().getUsername());
        userData.put("email", users.get().getEmail());
        userData.put("filepath", users.get().getFile());
        userData.put("role", users.get().getRole());
        userData.put("status", users.get().getStatus());
        // }
        // Add more fields if needed
        System.out.println("---------------------------\n");
        System.out.println(userData);
        System.out.println("---------------------------\n");
        return ResponseEntity.ok(userData);
    }

    /******************************************** */
    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        System.out.println("Logout triggered");
        return ResponseEntity.ok(Map.of("message", "Logged out (client should delete token)"));
    }

    // @GetMapping("/users")
    // public ResponseEntity<?> getAllusers(HttpServletRequest request) {
    // String header = request.getHeader("Authorization");

    // if (header == null || !header.startsWith("Bearer ")) {
    // return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Authorization
    // header missing or invalid");
    // }

    // // Extract JWT token
    // String token = header.substring(7); // remove "Bearer "

    // String username = jwtService.extractUsername(token);
    // System.out.println("============USERNAME IS============== " + username);
    // List<Users> users = userRepo.findByUsernameNot(username);
    // List<Map<String, ?>> filteredUsers = users.stream()
    // .map(u -> Map.of(
    // "id", u.getId(),
    // "username", u.getUsername(),
    // "filepath", u.getFile(),
    // "role", u.getRole(),
    // "status", u.getStatus()))
    // .collect(Collectors.toList());
    // // return ResponseEntity.ok(users);
    // System.out.println("USERS SIZE: " + users.size());
    // users.forEach(u -> System.out.println("Found user: " + u.getUsername()));
    // return ResponseEntity.ok(filteredUsers);
    // }
    @GetMapping("/users")
    public ResponseEntity<?> getAllusers(HttpServletRequest request) {
        String header = request.getHeader("Authorization");

        if (header == null || !header.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Authorization header missing or invalid");
        }

        // Extract JWT token
        String token = header.substring(7);
        String username = jwtService.extractUsername(token);
        Users currentUser = userRepo.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        System.out.println("============USERNAME IS============== " + username);

        List<Users> users = userRepo.findNonFriends(username, currentUser.getId());
        // List<Users> filteredUsers = userRepo.findAll();
        List<Map<String, ?>> filteredUsers = users.stream()
                .map(u -> Map.of(
                        "id", u.getId(),
                        "username", u.getUsername(),
                        "filepath", u.getFile(),
                        "role", u.getRole(),
                        "email", u.getEmail(),
                        "status", u.getStatus()))
                .collect(Collectors.toList());

        System.out.println("USERS SIZE: " + users.size());
        users.forEach(u -> System.out.println("Found user: " + u.getUsername()));

        return ResponseEntity.ok(filteredUsers);
    }

    @GetMapping("/validate")
    public ResponseEntity<String> validate(HttpServletRequest request) {
        System.out.println("============Validate triggered========");

        String header = request.getHeader("Authorization");
        System.out.println("header in middleware: " + header);

        if (header == null || !header.startsWith("Bearer ")) {
            return ResponseEntity.status(401).body("Missing token");
        }

        String token = header.substring(7);
        System.out.println("token in middleware: " + token);
        try {
            jwtService.isTokenValid(token);
            return ResponseEntity.ok().body("Valid token");

        } catch (Exception e) {
            return ResponseEntity.status(401).body("Invalid token");
        }
    }
}

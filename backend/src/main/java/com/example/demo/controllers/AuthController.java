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
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.demo.model.Users;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.JwtService;
import com.example.demo.service.UserService;

import jakarta.servlet.http.HttpServletRequest;

@RestController
@CrossOrigin(origins = "http://localhost:4200",
            allowCredentials = "true", 
            allowedHeaders = { "Authorization",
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

        try {
            Users newUser = userService.register(user, profilePicture);
            return ResponseEntity.ok(Map.of("user", newUser));
        } catch (IOException e) {
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, String>> login(@RequestBody Users user) {
        System.out.println("Login request from: " + user.getUsername());

        Optional<Users> res = userService.login(user.getUsername(), user.getPassword());

        if (res.isEmpty()) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
        }

        String jwt = jwtService.generateToken(res.get().getUsername());

        // ✅ Send token directly in response body
        return ResponseEntity.ok(Map.of("token", jwt));
    }

    /********************************** */
    // @GetMapping("/profile")
    // public ResponseEntity<?> getCurrentUser(HttpServletRequest authentication) {
    //     if (authentication == null) {
    //         return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Not authenticated");
    //     }
    //     String header = authentication.getHeader("Authorization");
    //     // String username = authentication.getName(); // get logged-in username

    //     User user = userRepo.findByUsername(username);

    //     if (user == null) {
    //         return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
    //     }

    //     // Return user info you want exposed (avoid returning password!)
    //     Map<String, Object> userData = new HashMap<>();
    //     userData.put("username", user.getUsername());
    //     userData.put("email", user.getEmail());
    //     // add more fields if needed

    //     return ResponseEntity.ok(userData);
    // }
    @GetMapping("/profile")
    public ResponseEntity<?> getCurrentUser(HttpServletRequest request) {
        String header = request.getHeader("Authorization");

        if (header == null || !header.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Authorization header missing or invalid");
        }

        // Extract JWT token
        String token = header.substring(7); // remove "Bearer "

        String username;
        try {
            username = jwtService.extractUsername(token); // parse token to get username
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid token");
        }

        List<Users> users = userRepo.findByUsername(username);

        if (users == null || users.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
        }

        Map<String, Object> userData = new HashMap<>();
        for (Users user : users) {
            userData.put("username", user.getUsername());
            userData.put("email", user.getEmail());
            userData.put("filepath", user.getFile());
        }
        // Add more fields if needed

        return ResponseEntity.ok(userData);
    }


    /******************************************** */
    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        System.out.println("Logout triggered");
        return ResponseEntity.ok(Map.of("message", "Logged out (client should delete token)"));
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllusers() {
        List<Users> users = userService.findAll();
        List<Map<String, ?>> filteredUsers = users.stream()
                .map(u -> Map.of("id", u.getId(), "username", u.getUsername()))
                .collect(Collectors.toList());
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
    // ✅ Protected test endpoint
    // @GetMapping("/auth")
    // public ResponseEntity<?> protectedEndpoint(@RequestHeader("Authorization")
    // String authHeader) {
    // System.out.println("Auth endpoint triggered");
    // if (authHeader == null || !authHeader.startsWith("Bearer ")) {
    // return ResponseEntity.status(401).body("Missing or invalid Authorization
    // header");
    // }
    // String token = authHeader.substring(7); // Strip "Bearer "
    // boolean isValid = jwtService.isTokenValid(token);
    // if (!isValid) {
    // return ResponseEntity.status(401).body("Invalid token");
    // }
    // String username = jwtService.extractUsername(token);
    // return ResponseEntity.ok(Map.of("message", "Hello " + username));
    // }
}


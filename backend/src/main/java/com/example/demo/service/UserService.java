package com.example.demo.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Optional;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.demo.model.Users;
import com.example.demo.repository.UserRepository;

import jakarta.transaction.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private static final String UPLOADS_DIR = System.getProperty("user.dir") + "/app-uploads/pfp";

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<Users> findAll() {
        return userRepository.findAll();
    }

    public Optional<Users> findByUser(String username) {
        return userRepository.findByUsername(username);
    }

    public List<Users> findByRoleAdmin(String username) {
        return userRepository.findRoleByUsername(username);
    }
    // public String extractUsername(String token) {
    // return Jwts.parser()
    // .setSigningKey(SECRET_KEY)
    // .parseClaimsJws(token)
    // .getBody()
    // .getSubject(); // "sub" claim
    // }

    @Transactional
    public Users register(Users user, MultipartFile profilePicture) throws IOException {
        // Handle profile picture upload
        if (profilePicture != null && !profilePicture.isEmpty()) {
            String fileName = System.currentTimeMillis() + "_" + profilePicture.getOriginalFilename();
            // System.out.println("fiel name " + fileName);
            Path uploadPath = Paths.get(UPLOADS_DIR);

            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            } else {
                Path filePath = uploadPath.resolve(fileName);
                profilePicture.transferTo(filePath.toFile());
                user.setFile(filePath.toString());
            }
        } else {
            user.setFile("");
        }
        // System.out.println("user name " + user);
        return userRepository.save(user);
    }

    public Optional<Users> login(String username, String rawPassword) {
        Optional<Users> userOpt = userRepository.findByUsername(username);

        // If user does not exist → return empty
        if (userOpt.isEmpty()) {
            return Optional.empty();
        }

        Users user = userOpt.get();

        // Check user status
        if (!user.getStatus().equalsIgnoreCase("active")) {
            return Optional.empty();
        }

        // Validate password using BCrypt
        boolean isMatch = new BCryptPasswordEncoder().matches(rawPassword, user.getPassword());

        if (!isMatch) {
            return Optional.empty();
        }

        return Optional.of(user);
    }
}

package com.example.demo.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Optional;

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
                // System.out.println("file path " + filePath);
                profilePicture.transferTo(filePath.toFile());
                // System.out.println("File exists after save? " + Files.exists(filePath));
                // Save the path in the user entity
                user.setFile(filePath.toString());
            }
        } else {
            user.setFile("");
        }
        // System.out.println("user name " + user);
        return userRepository.save(user);
    }

    public Optional<Users> login(String username, String password) {
        Optional<Users> user = userRepository.findByUsernameAndPassword(username, password);
        if (user.get().getStatus().equals("active")) {
            return userRepository.findByUsernameAndPassword(username, password);
        } else {
            return null;
        }
        // return userRepository.findByUsernameAndPassword(username, password);
    }
}

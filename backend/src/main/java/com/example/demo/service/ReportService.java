package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.model.Post;
import com.example.demo.model.Reports;
import com.example.demo.model.Users;
import com.example.demo.repository.ReportRepository;

@Service
public class ReportService {

    private final ReportRepository postReportRepository;

    public ReportService(ReportRepository postReportRepository) {
        this.postReportRepository = postReportRepository;
    }

    // Save a report
    public Reports reportPost(Post post, String reporterUsername, String reason) {
        Reports report = new Reports(
                null,
                post,
                null, // no user
                reporterUsername,
                reason,
                LocalDateTime.now()
        );
        return postReportRepository.save(report);
    }

    public Reports reportUser(Users reportedUser, String reporterUsername, String reason) {
        Reports report = new Reports(
                null,
                null, // no post
                reportedUser,
                reporterUsername,
                reason,
                LocalDateTime.now()
        );
        return postReportRepository.save(report);
    }

    // Get reports made by a specific user
    public List<Reports> getReportsByUser(String username) {
        return postReportRepository.findByReporterUsername(username);
    }

    public List<Reports> getAllReposrts() {
        return postReportRepository.findAll();
    }
}

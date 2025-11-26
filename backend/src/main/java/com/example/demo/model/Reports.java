package com.example.demo.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "reports")
@AllArgsConstructor
@NoArgsConstructor
@Getter @Setter
public class Reports {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // OPTIONAL: Post being reported
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "post_id")
    @JsonIgnore
    private Post post;

    // OPTIONAL: User being reported
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reported_user_id")
    @JsonIgnore
    private Users reportedUser;

    // The user submitting the report
    @Column(nullable = false)
    private String reporterUsername;

    @Column(nullable = false, length = 500)
    private String reason;

    @Column(nullable = false)
    private LocalDateTime reportedAt;

    // Convenience getters
    public Long getPostId() {
        return post != null ? post.getId() : null;
    }

    public Long getReportedUserId() {
        return reportedUser != null ? reportedUser.getId() : null;
    }
}

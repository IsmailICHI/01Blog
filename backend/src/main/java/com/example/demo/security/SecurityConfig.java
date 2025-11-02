package com.example.demo.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import com.example.demo.filter.JwtAuthFilter;

import jakarta.servlet.http.HttpServletResponse;

@Configuration
@EnableWebSecurity
public class SecurityConfig implements WebMvcConfigurer {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http, JwtAuthFilter jwtAuthFilter) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                // .authorizeHttpRequests(auth -> auth
                // .requestMatchers("*").permitAll()
                // .requestMatchers("/admin/**").hasRole("ADMIN")
                // .requestMatchers("/app-uploads/**").permitAll()
                // // .requestMatchers("/app-uploads/posts/**").permitAll()
                // .requestMatchers("post/*").permitAll()
                // .anyRequest().authenticated())
                .cors(cors -> {
                })
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/login", "/api/register", "/api/logout", "/api/validate",
                                "/app-uploads/**", "/api/users")
                        .permitAll()
                        .requestMatchers("/api/posts/**", "/api/comments").permitAll()
                        .requestMatchers("/api/post/**").permitAll() // "/api/edit/**"
                        .requestMatchers("/api/edit/**").permitAll() // "/api/edit/**"
                        .requestMatchers("/api/report/**").permitAll() // /api/friends
                        .requestMatchers("/api/friends/**").permitAll() // /api/friends
                        .requestMatchers("/admin/**").hasRole("ADMIN")
                        .anyRequest().authenticated())
                .logout(logout -> logout
                        .logoutUrl("/spring-logout") // avoid conflict with your custom /logout
                        .logoutSuccessHandler((request, response, authentication) -> {
                            response.setStatus(HttpServletResponse.SC_OK);
                        }));
        return http.build();
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry
                .addResourceHandler("/pfp/**")
                .addResourceLocations("file:/home/iichi/Desktop/01Blog_V2/backend/app-uploads/pfp/");

        // registry
        // .addResourceHandler("/posts/**")
        // .addResourceLocations("file:/home/iichi/Desktop/01Blog_V2/backend/app-uploads/posts/");
    }
}

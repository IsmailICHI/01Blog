// // 📁 com.example.demo.security.JwtAuthFilter.java
// package com.example.demo.security;

// import java.io.IOException;
// import java.util.List;

// import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
// import org.springframework.security.core.context.SecurityContextHolder;
// import org.springframework.stereotype.Component;
// import org.springframework.web.filter.OncePerRequestFilter;

// import jakarta.servlet.FilterChain;
// import jakarta.servlet.ServletException;
// import jakarta.servlet.http.Cookie;
// import jakarta.servlet.http.HttpServletRequest;
// import jakarta.servlet.http.HttpServletResponse;

// @Component
// public class JwtAuthFilter extends OncePerRequestFilter {

//     private final JwtService jwtService;

//     public JwtAuthFilter(JwtService jwtService) {
//         this.jwtService = jwtService;
//     }

//     @Override
//     protected void doFilterInternal(HttpServletRequest request,
//             HttpServletResponse response,
//             FilterChain filterChain)
//             throws ServletException, IOException {

//         // 1. Extract token from cookie
//         String token = extractTokenFromCookies(request);

//         // 2. Validate token
//         if (token != null && jwtService.isTokenValid(token)) {
//             String username = jwtService.extractUsername(token);

//             // 3. Set authenticated user in SecurityContext
//             UsernamePasswordAuthenticationToken auth
//                     = new UsernamePasswordAuthenticationToken(username, null, List.of());

//             SecurityContextHolder.getContext().setAuthentication(auth);
//         }

//         // 4. Continue filter chain
//         filterChain.doFilter(request, response);
//     }

//     public String extractTokenFromCookies(HttpServletRequest request) {
//         if (request.getCookies() != null) {
//             for (Cookie cookie : request.getCookies()) {
//                 if ("jwt".equals(cookie.getName())) {
//                     return cookie.getValue();
//                 }
//             }
//         }
//         return null;
//     }
// }

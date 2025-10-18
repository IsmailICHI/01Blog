package com.example.demo.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;

import jakarta.servlet.http.HttpServletResponse;

// // import jakarta.servlet.http.HttpServletResponse;
// @Configuration
// @EnableWebSecurity
// public class SecurityConfig {
//     // @Bean
//     // public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
//     //     http
//     //             .csrf(csrf -> csrf.disable())
//     //             .cors() // enables CORS config from WebMvcConfigurer or CorsConfigurationSource
//     //             .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
//     //             .authorizeHttpRequests(auth -> auth
//     //             .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll() // Allow preflight
//     //             .requestMatchers(HttpMethod.POST, "/posts").authenticated()
//     //             .requestMatchers(HttpMethod.GET, "/posts").permitAll()
//     //             .anyRequest().denyAll()
//     //             )
//     //             // This is just to bypass actual authentication for now, replace with your JWT filter later
//     //             .oauth2ResourceServer(oauth2 -> oauth2.jwt().jwtAuthenticationConverter(authentication -> authentication));
//     //     return http.build();
//     // }
//     @Bean
//     public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
//         http
//                 // .cors()
//                 // .and()
//                 .csrf(csrf -> csrf.disable())
//                 .sessionManagement(session -> session
//                 .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
//                 )
//                 .authorizeHttpRequests(auth -> auth
//                 .requestMatchers("/login", "/register", "/logout").permitAll()
//                 // .requestMatchers(HttpMethod.POST, "/posts").authenticated()
//                 .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
//                 .requestMatchers("/posts/**").permitAll()
//                 .anyRequest().authenticated()
//                 )
//                 .logout(logout -> logout
//                 .logoutUrl("/spring-logout")
//                 .logoutSuccessHandler((request, response, authentication) -> {
//                     response.setStatus(HttpServletResponse.SC_OK);
//                 })
//                 );
//         // ✅ Add your JWT filter before the default username/password auth filter
//         // http.addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
//         return http.build();
//     }
//     // CORS config for localhost:4200
//     @Bean
//     public CorsConfigurationSource corsConfigurationSource() {
//         CorsConfiguration config = new CorsConfiguration();
//         config.setAllowedOrigins(List.of("http://localhost:4200"));
//         config.setAllowedMethods(List.of("GET", "POST", "OPTIONS"));
//         config.setAllowedHeaders(List.of("*"));
//         config.setAllowCredentials(true);
//         UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
//         source.registerCorsConfiguration("/**", config);
//         return source;
//     }
// }
// @Configuration
// @EnableWebSecurity
// public class SecurityConfig {
//     @Bean
//     public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
//         http
//                 // .cors()
//                 // .and()
//                 .csrf(csrf -> csrf.disable())
//                 .sessionManagement(session -> session
//                 .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
//                 )
//                 .authorizeHttpRequests(auth -> auth
//                 .requestMatchers("/login", "/register", "/logout").permitAll()
//                 // .requestMatchers(HttpMethod.POST, "/posts").authenticated()
//                 .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
//                 .requestMatchers("/posts/**").permitAll()
//                 .anyRequest().authenticated()
//                 )
//                 .logout(logout -> logout
//                 .logoutUrl("/spring-logout")
//                 .logoutSuccessHandler((request, response, authentication) -> {
//                     response.setStatus(HttpServletResponse.SC_OK);
//                 })
//                 );
//         // ✅ Add your JWT filter before the default username/password auth filter
//         // http.addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
//         return http.build();
//     }
// }
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth
                    .requestMatchers("app-uploads/**").permitAll()
                    .requestMatchers("*").permitAll()
                    .anyRequest().authenticated()
                )
                .logout(logout -> logout
                .logoutUrl("/spring-logout") // avoid conflict with your custom /logout
                .logoutSuccessHandler((request, response, authentication) -> {
                    response.setStatus(HttpServletResponse.SC_OK);
                })
                );
        return http.build();
    }
}

//java.com.example.demo.configs
package com.example.demo.configs;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import io.micrometer.common.lang.NonNull;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // This tells Spring Boot:
        // "Whenever a request comes to /app-uploads/**, look in this folder on disk"
        registry.addResourceHandler("/app-uploads/**")
                .addResourceLocations("file:/home/iichi/Desktop/01Blog_V2/backend/app-uploads/");
        // registry.addResourceHandler("/app-uploads/**")
        // .addResourceLocations("file:/home/iichi/Desktop/01Blog_V2/backend/app-uploads/posts/");
        // <-- replace this with your real absolute path (must end with /)
    }

    // @Bean
    // public WebMvcConfigurer corsConfigurer() {
    //     return new WebMvcConfigurer() {
    //         @NonNull
    //         @Override
    //         public void addCorsMappings(CorsRegistry registry) {
    //             registry.addMapping("/**") // Allow all endpoints
    //                     .allowedOrigins("http://localhost:4200") // Angular dev server
    //                     .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
    //                     .allowedHeaders("*")
    //                     .allowCredentials(true); // Allow cookies (important for JWT via cookies)
    //         }
    //     };
    // }
}

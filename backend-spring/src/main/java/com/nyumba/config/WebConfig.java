package com.nyumba.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Paths;

@Configuration
public class WebConfig implements WebMvcConfigurer {

  private final String corsOrigin;
  private final String uploadsDir;

  public WebConfig(@Value("${nyumba.cors-origin}") String corsOrigin,
                   @Value("${nyumba.uploads-dir}") String uploadsDir) {
    this.corsOrigin = corsOrigin;
    this.uploadsDir = uploadsDir;
  }

  @Override
  public void addCorsMappings(CorsRegistry registry) {
    registry.addMapping("/api/**")
        .allowedOrigins(corsOrigin)
        .allowedMethods("GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS")
        .allowCredentials(true);
    registry.addMapping("/uploads/**").allowedOrigins("*");
  }

  @Override
  public void addResourceHandlers(ResourceHandlerRegistry registry) {
    String location = Paths.get(uploadsDir).toAbsolutePath().normalize() + "/";
    registry.addResourceHandler("/uploads/**")
        .addResourceLocations("file:" + location)
        .setCachePeriod(60 * 60 * 24 * 7);
  }
}

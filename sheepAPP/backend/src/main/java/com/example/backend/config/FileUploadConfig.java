package com.example.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

import jakarta.annotation.PostConstruct;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@Configuration
public class FileUploadConfig {
    
    @Value("${app.upload.dir}")
    private String uploadDir;
    
    @Value("${app.upload.births.path}")
    private String birthsPath;
    
    @Value("${app.upload.animals.path}")
    private String animalsPath;
    
    @PostConstruct
    public void init() {
        try {
            // Create main upload directory
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }
            
            // Create births subdirectory
            Path birthsUploadPath = Paths.get(uploadDir, birthsPath);
            if (!Files.exists(birthsUploadPath)) {
                Files.createDirectories(birthsUploadPath);
            }
            
            // Create animals subdirectory
            Path animalsUploadPath = Paths.get(uploadDir, animalsPath);
            if (!Files.exists(animalsUploadPath)) {
                Files.createDirectories(animalsUploadPath);
            }
            
            System.out.println("Upload directories created successfully at: " + uploadDir);
        } catch (Exception e) {
            System.err.println("Failed to create upload directories: " + e.getMessage());
        }
    }
    
    public String getUploadDir() {
        return uploadDir;
    }
    
    public String getBirthsPath() {
        return birthsPath;
    }
    
    public String getAnimalsPath() {
        return animalsPath;
    }
}

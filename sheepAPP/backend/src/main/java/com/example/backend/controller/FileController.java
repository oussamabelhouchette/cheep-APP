package com.example.backend.controller;

import com.example.backend.config.FileUploadConfig;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import java.io.File;
import java.nio.file.Path;
import java.nio.file.Paths;

@RestController
@RequestMapping("/uploads")
@CrossOrigin(origins = "http://localhost:4200")
public class FileController {
    
    @Autowired
    private FileUploadConfig fileUploadConfig;
    
    @GetMapping("/**")
    public ResponseEntity<Resource> serveFile(@RequestParam(required = false) String size, HttpServletRequest request) {
        try {
            // Extract the file path from the request URI
            String requestURI = request.getRequestURI();
            String filePath = requestURI.substring("/uploads/".length());
            
            // Determine which size to serve
            String actualFilePath = determineFilePath(filePath, size);
            
            Path path = Paths.get(fileUploadConfig.getUploadDir(), actualFilePath);
            File file = path.toFile();
            
            if (!file.exists()) {
                return ResponseEntity.notFound().build();
            }
            
            Resource resource = new FileSystemResource(file);
            
            // Determine content type
            String contentType = getContentType(file.getName());
            
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline")
                    .body(resource);
                    
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    private String determineFilePath(String filePath, String size) {
        if (size == null || size.equals("original")) {
            return filePath;
        }
        
        // For now, just return the original path
        // In a more sophisticated implementation, you could handle different sizes
        return filePath;
    }
    
    private String getContentType(String filename) {
        String extension = filename.substring(filename.lastIndexOf(".") + 1).toLowerCase();
        
        switch (extension) {
            case "jpg":
            case "jpeg":
                return "image/jpeg";
            case "png":
                return "image/png";
            case "gif":
                return "image/gif";
            case "webp":
                return "image/webp";
            default:
                return "application/octet-stream";
        }
    }
}

package com.example.backend.service;

import com.example.backend.config.FileUploadConfig;
import com.example.backend.dto.ImageSet;
import net.coobird.thumbnailator.Thumbnails;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class ImageService {
    
    @Autowired
    private FileUploadConfig fileUploadConfig;
    
    private static final int THUMBNAIL_SIZE = 150;
    private static final int MEDIUM_SIZE = 400;
    
    public ImageSet processAndStoreImages(List<MultipartFile> files, String entityType, String entityId) {
        if (files == null || files.isEmpty()) {
            return new ImageSet(new ArrayList<>(), new ArrayList<>(), new ArrayList<>());
        }
        
        List<String> originalImages = new ArrayList<>();
        List<String> thumbnailImages = new ArrayList<>();
        List<String> mediumImages = new ArrayList<>();
        
        // Create date-based directory structure
        String datePath = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy/MM"));
        String basePath = Paths.get(fileUploadConfig.getUploadDir(), entityType, datePath).toString();
        
        try {
            // Create directory if it doesn't exist
            Path directory = Paths.get(basePath);
            if (!Files.exists(directory)) {
                Files.createDirectories(directory);
            }
            
            for (MultipartFile file : files) {
                if (file.isEmpty()) continue;
                
                // Validate file type
                if (!isValidImage(file)) {
                    throw new IllegalArgumentException("Invalid file type: " + file.getOriginalFilename());
                }
                
                // Generate unique filename
                String fileExtension = getFileExtension(file.getOriginalFilename());
                String baseFileName = entityId + "_" + UUID.randomUUID().toString().substring(0, 8);
                
                // Save original image
                String originalFileName = baseFileName + "_original" + fileExtension;
                Path originalPath = Paths.get(basePath, originalFileName);
                Files.copy(file.getInputStream(), originalPath);
                
                // Create thumbnail
                String thumbnailFileName = baseFileName + "_thumbnail.jpg";
                Path thumbnailPath = Paths.get(basePath, thumbnailFileName);
                createThumbnail(originalPath.toFile(), thumbnailPath.toFile(), THUMBNAIL_SIZE, THUMBNAIL_SIZE);
                
                // Create medium size
                String mediumFileName = baseFileName + "_medium.jpg";
                Path mediumPath = Paths.get(basePath, mediumFileName);
                createThumbnail(originalPath.toFile(), mediumPath.toFile(), MEDIUM_SIZE, MEDIUM_SIZE);
                
                // Store relative paths for database
                String relativePath = entityType + "/" + datePath;
                originalImages.add(relativePath + "/" + originalFileName);
                thumbnailImages.add(relativePath + "/" + thumbnailFileName);
                mediumImages.add(relativePath + "/" + mediumFileName);
            }
            
        } catch (IOException e) {
            throw new RuntimeException("Failed to process images", e);
        }
        
        return new ImageSet(originalImages, thumbnailImages, mediumImages);
    }
    
    private void createThumbnail(File inputFile, File outputFile, int width, int height) throws IOException {
        Thumbnails.of(inputFile)
                .size(width, height)
                .outputFormat("jpg")
                .outputQuality(0.8)
                .toFile(outputFile);
    }
    
    private boolean isValidImage(MultipartFile file) {
        String contentType = file.getContentType();
        return contentType != null && contentType.startsWith("image/");
    }
    
    private String getFileExtension(String filename) {
        if (filename == null || filename.lastIndexOf(".") == -1) {
            return ".jpg";
        }
        return filename.substring(filename.lastIndexOf("."));
    }
    
    public String getImageUrl(String relativePath) {
        return "/uploads/" + relativePath;
    }
    
    public List<String> getImageUrls(List<String> relativePaths) {
        List<String> urls = new ArrayList<>();
        for (String path : relativePaths) {
            urls.add(getImageUrl(path));
        }
        return urls;
    }
    
    public String createImagesJson(List<String> originalImages, List<String> thumbnailImages, List<String> mediumImages) {
        // Create a more compact JSON structure
        StringBuilder json = new StringBuilder();
        json.append("{");
        json.append("\"o\": [");
        for (int i = 0; i < originalImages.size(); i++) {
            if (i > 0) json.append(",");
            json.append("\"").append(originalImages.get(i)).append("\"");
        }
        json.append("],");
        json.append("\"t\": [");
        for (int i = 0; i < thumbnailImages.size(); i++) {
            if (i > 0) json.append(",");
            json.append("\"").append(thumbnailImages.get(i)).append("\"");
        }
        json.append("],");
        json.append("\"m\": [");
        for (int i = 0; i < mediumImages.size(); i++) {
            if (i > 0) json.append(",");
            json.append("\"").append(mediumImages.get(i)).append("\"");
        }
        json.append("]");
        json.append("}");
        return json.toString();
    }
    
    public List<String> parseImageList(String imagesJson) {
        List<String> images = new ArrayList<>();
        if (imagesJson == null || imagesJson.trim().isEmpty()) {
            return images;
        }
        
        try {
            // Simple JSON parsing for thumbnail images (compact format)
            if (imagesJson.contains("\"t\"")) {
                String thumbnailSection = imagesJson.substring(imagesJson.indexOf("\"t\""));
                thumbnailSection = thumbnailSection.substring(thumbnailSection.indexOf("[") + 1, thumbnailSection.indexOf("]"));
                
                String[] imagePaths = thumbnailSection.split(",");
                for (String path : imagePaths) {
                    String cleanPath = path.trim().replaceAll("\"", "");
                    if (!cleanPath.isEmpty()) {
                        images.add(cleanPath);
                    }
                }
            } else if (imagesJson.contains("\"thumbnail\"")) {
                // Fallback for old format
                String thumbnailSection = imagesJson.substring(imagesJson.indexOf("\"thumbnail\""));
                thumbnailSection = thumbnailSection.substring(thumbnailSection.indexOf("[") + 1, thumbnailSection.indexOf("]"));
                
                String[] imagePaths = thumbnailSection.split(",");
                for (String path : imagePaths) {
                    String cleanPath = path.trim().replaceAll("\"", "");
                    if (!cleanPath.isEmpty()) {
                        images.add(cleanPath);
                    }
                }
            }
        } catch (Exception e) {
            // If JSON parsing fails, treat as single image path
            images.add(imagesJson);
        }
        
        return images;
    }
}

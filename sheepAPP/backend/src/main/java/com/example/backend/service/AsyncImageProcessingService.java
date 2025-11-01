package com.example.backend.service;

import com.example.backend.dto.ImageSet;
import com.example.backend.model.Birth;
import com.example.backend.repository.BirthRepository;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CompletableFuture;

@Service
public class AsyncImageProcessingService {
    
    private final ImageService imageService;
    private final BirthRepository birthRepository;
    
    public AsyncImageProcessingService(ImageService imageService, BirthRepository birthRepository) {
        this.imageService = imageService;
        this.birthRepository = birthRepository;
    }
    
    @Async
    public CompletableFuture<Void> processRemainingImages(
            Long birthId,
            List<MultipartFile> remainingFiles,
            List<String> existingOriginalPaths,
            List<String> existingThumbnailPaths,
            List<String> existingMediumPaths) {
        
        try {
            System.out.println("Starting async processing for birth ID: " + birthId);
            System.out.println("Processing " + remainingFiles.size() + " remaining images");
            
            if (remainingFiles.isEmpty()) {
                System.out.println("No remaining images to process");
                return CompletableFuture.completedFuture(null);
            }
            
            // Process remaining images
            ImageSet additionalImageSet = imageService.processAndStoreImages(
                remainingFiles, 
                "births", 
                "birth_" + System.currentTimeMillis()
            );
            
            // Merge with existing images
            List<String> allOriginalPaths = new ArrayList<>(existingOriginalPaths);
            List<String> allThumbnailPaths = new ArrayList<>(existingThumbnailPaths);
            List<String> allMediumPaths = new ArrayList<>(existingMediumPaths);
            
            allOriginalPaths.addAll(additionalImageSet.getOriginalImages());
            allThumbnailPaths.addAll(additionalImageSet.getThumbnailImages());
            allMediumPaths.addAll(additionalImageSet.getMediumImages());
            
            // Create updated JSON
            String updatedImagesJson = imageService.createImagesJson(
                allOriginalPaths,
                allThumbnailPaths,
                allMediumPaths
            );
            
            // Update birth record
            Birth birth = birthRepository.findById(birthId)
                .orElseThrow(() -> new RuntimeException("Birth record not found: " + birthId));
            
            birth.setImages(updatedImagesJson);
            birthRepository.save(birth);
            
            System.out.println("Completed async processing for birth ID: " + birthId);
            System.out.println("Total images now: " + allThumbnailPaths.size());
            
        } catch (Exception e) {
            System.err.println("Error in async image processing for birth ID: " + birthId);
            e.printStackTrace();
        }
        
        return CompletableFuture.completedFuture(null);
    }
    
    @Async
    public CompletableFuture<Void> processAllImagesFromBytes(
            Long birthId,
            List<com.example.backend.controller.BirthController.FileData> fileDataList,
            int defaultImageIndex) {
        
        List<MultipartFile> multipartFiles = new ArrayList<>();
        
        try {
            System.out.println("Starting async processing for ALL images, birth ID: " + birthId);
            System.out.println("Processing " + (fileDataList != null ? fileDataList.size() : 0) + " images");
            System.out.println("Default image index: " + defaultImageIndex);
            
            if (fileDataList == null || fileDataList.isEmpty()) {
                System.out.println("No images to process");
                return CompletableFuture.completedFuture(null);
            }
            
            // Convert file data to MultipartFile wrappers
            for (com.example.backend.controller.BirthController.FileData fileData : fileDataList) {
                if (fileData == null || fileData.getBytes() == null || fileData.getBytes().length == 0) {
                    System.out.println("Skipping invalid file data");
                    continue;
                }
                
                // Create a wrapper MultipartFile from bytes
                MultipartFile multipartFile = new ByteArrayMultipartFile(
                    fileData.getBytes(), 
                    fileData.getOriginalFilename(), 
                    fileData.getContentType()
                );
                multipartFiles.add(multipartFile);
                
                System.out.println("Created MultipartFile wrapper for: " + fileData.getOriginalFilename());
            }
            
            if (multipartFiles.isEmpty()) {
                System.err.println("No valid files to process");
                return CompletableFuture.completedFuture(null);
            }
            
            System.out.println("Successfully created " + multipartFiles.size() + " MultipartFile wrappers");
            
            // Process all images asynchronously using wrapped files
            ImageSet imageSet = imageService.processAndStoreImages(
                multipartFiles, 
                "births", 
                "birth_" + System.currentTimeMillis()
            );
            
            // Determine default image path
            String defaultImagePath = null;
            if (defaultImageIndex >= 0 && defaultImageIndex < imageSet.getThumbnailImages().size()) {
                defaultImagePath = imageSet.getThumbnailImages().get(defaultImageIndex);
            } else if (!imageSet.getThumbnailImages().isEmpty()) {
                // Fallback to first image if index is invalid
                defaultImagePath = imageSet.getThumbnailImages().get(0);
            }
            
            // Create JSON with all images
            String imagesJson = imageService.createImagesJson(
                imageSet.getOriginalImages(),
                imageSet.getThumbnailImages(),
                imageSet.getMediumImages()
            );
            
            // Update birth record with processed images
            Birth birth = birthRepository.findById(birthId)
                .orElseThrow(() -> new RuntimeException("Birth record not found: " + birthId));
            
            birth.setImages(imagesJson);
            birth.setDefaultImage(defaultImagePath);
            birthRepository.save(birth);
            
            System.out.println("Completed async processing for birth ID: " + birthId);
            System.out.println("Total images processed: " + imageSet.getThumbnailImages().size());
            System.out.println("Default image set to: " + defaultImagePath);
            
        } catch (Exception e) {
            System.err.println("Error in async image processing for birth ID: " + birthId);
            e.printStackTrace();
        }
        
        return CompletableFuture.completedFuture(null);
    }
    
    // Helper class to wrap byte array as MultipartFile
    private static class ByteArrayMultipartFile implements MultipartFile {
        private final byte[] content;
        private final String originalFilename;
        private final String contentType;
        
        public ByteArrayMultipartFile(byte[] content, String originalFilename, String contentType) {
            this.content = content;
            this.originalFilename = originalFilename;
            this.contentType = contentType != null ? contentType : "image/jpeg";
        }
        
        @Override
        public String getName() {
            return "file";
        }
        
        @Override
        public String getOriginalFilename() {
            return originalFilename;
        }
        
        @Override
        public String getContentType() {
            return contentType;
        }
        
        @Override
        public boolean isEmpty() {
            return content == null || content.length == 0;
        }
        
        @Override
        public long getSize() {
            return content != null ? content.length : 0;
        }
        
        @Override
        public byte[] getBytes() throws IOException {
            return content;
        }
        
        @Override
        public java.io.InputStream getInputStream() throws IOException {
            return new java.io.ByteArrayInputStream(content);
        }
        
        @Override
        public void transferTo(File dest) throws IOException, IllegalStateException {
            Files.write(dest.toPath(), content);
        }
    }
}



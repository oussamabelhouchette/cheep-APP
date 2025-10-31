package com.example.backend.dto;

import java.util.List;

public class ImageSet {
    private List<String> originalImages;
    private List<String> thumbnailImages;
    private List<String> mediumImages;
    private String defaultImage; // Selected default image path
    
    public ImageSet() {}
    
    public ImageSet(List<String> originalImages, List<String> thumbnailImages, List<String> mediumImages) {
        this.originalImages = originalImages;
        this.thumbnailImages = thumbnailImages;
        this.mediumImages = mediumImages;
        // Set first thumbnail as default if available
        this.defaultImage = thumbnailImages != null && !thumbnailImages.isEmpty() ? thumbnailImages.get(0) : null;
    }
    
    public ImageSet(List<String> originalImages, List<String> thumbnailImages, List<String> mediumImages, String defaultImage) {
        this.originalImages = originalImages;
        this.thumbnailImages = thumbnailImages;
        this.mediumImages = mediumImages;
        this.defaultImage = defaultImage;
    }
    
    public List<String> getOriginalImages() {
        return originalImages;
    }
    
    public void setOriginalImages(List<String> originalImages) {
        this.originalImages = originalImages;
    }
    
    public List<String> getThumbnailImages() {
        return thumbnailImages;
    }
    
    public void setThumbnailImages(List<String> thumbnailImages) {
        this.thumbnailImages = thumbnailImages;
    }
    
    public List<String> getMediumImages() {
        return mediumImages;
    }
    
    public void setMediumImages(List<String> mediumImages) {
        this.mediumImages = mediumImages;
    }
    
    // Helper method to get first thumbnail for display
    public String getFirstThumbnail() {
        return defaultImage != null ? defaultImage : 
               (thumbnailImages != null && !thumbnailImages.isEmpty() ? thumbnailImages.get(0) : null);
    }
    
    public String getDefaultImage() {
        return defaultImage;
    }
    
    public void setDefaultImage(String defaultImage) {
        this.defaultImage = defaultImage;
    }
}

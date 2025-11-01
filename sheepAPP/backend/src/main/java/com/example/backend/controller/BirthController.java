package com.example.backend.controller;

import com.example.backend.dto.ImageSet;
import com.example.backend.model.Animal;
import com.example.backend.model.Birth;
import com.example.backend.repository.AnimalRepository;
import com.example.backend.repository.AnimalTypeRepository;
import com.example.backend.repository.BirthRepository;
import com.example.backend.service.ImageService;
import com.example.backend.service.AsyncImageProcessingService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.net.URI;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.concurrent.Executor;
import java.util.concurrent.Executors;

@RestController
@RequestMapping("/api/births")
@CrossOrigin(origins = {"http://localhost:4200", "http://localhost:8080"})
public class BirthController {
    private final BirthRepository birthRepository;
    private final AnimalRepository animalRepository;
    private final AnimalTypeRepository animalTypeRepository;
    private final ImageService imageService;
    private final AsyncImageProcessingService asyncImageProcessingService;
    private final ObjectMapper objectMapper;
    
    // Dedicated executor for reading file bytes immediately (non-blocking)
    private static final Executor fileReadingExecutor = Executors.newCachedThreadPool(r -> {
        Thread t = new Thread(r);
        t.setDaemon(true);
        t.setName("file-reading-" + t.getId());
        return t;
    });

    public BirthController(BirthRepository birthRepository, AnimalRepository animalRepository, AnimalTypeRepository animalTypeRepository, ImageService imageService, AsyncImageProcessingService asyncImageProcessingService, ObjectMapper objectMapper) {
        this.birthRepository = birthRepository;
        this.animalRepository = animalRepository;
        this.animalTypeRepository = animalTypeRepository;
        this.imageService = imageService;
        this.asyncImageProcessingService = asyncImageProcessingService;
        this.objectMapper = objectMapper;
    }

    @GetMapping
    public List<Birth> findAll() {
        return birthRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Birth> findById(@PathVariable Long id) {
        return birthRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/animal/{barcode}")
    public List<Birth> findByAnimalBarcode(@PathVariable String barcode) {
        return birthRepository.findByAnimalBarcode(barcode);
    }
    
    @PostMapping("/test-multipart")
    public ResponseEntity<String> testMultipart(@RequestParam("test") String testData) {
        System.out.println("Test endpoint received: " + testData);
        return ResponseEntity.ok("Received: " + testData);
    }

    @PostMapping
    public ResponseEntity<Birth> create(@RequestBody BirthCreateRequest request) {
        // Create the animal first
        Animal animal = new Animal();
        animal.setName(""); // Set empty name
        animal.setType(request.getAnimalType());
        animal.setAge(request.getAnimalAge());
        animal.setGender(request.getAnimalGender());
        animal.setOwnershipType("غنمي"); // Set to "Owned" as requested
        animal.setWeight(request.getAnimalWeight());
        animal.setHealthStatus(request.getAnimalHealthStatus());
        
        Animal savedAnimal = animalRepository.save(animal);

        // Create the birth record
        Birth birth = new Birth();
        birth.setBirthDate(request.getBirthDate());
        birth.setAnimalBarcode(savedAnimal.getBarcode());

        Birth savedBirth = birthRepository.save(birth);

        return ResponseEntity.created(URI.create("/api/births/" + savedBirth.getId())).body(savedBirth);
    }
    
    @PostMapping(value = "/with-images", consumes = "multipart/form-data")
    public ResponseEntity<Birth> createWithImages(
            @RequestParam("birthData") String birthDataJson,
            @RequestParam("files") List<MultipartFile> files,
            @RequestParam(value = "defaultImageIndex", defaultValue = "0") int defaultImageIndex) {
        
        try {
            System.out.println("Received birth data JSON: " + birthDataJson);
            System.out.println("Received files count: " + (files != null ? files.size() : "null"));
            System.out.println("Default image index: " + defaultImageIndex);
            
            if (files == null || files.isEmpty()) {
                System.err.println("No files received");
                return ResponseEntity.badRequest().build();
            }
            
            // Validate default image index
            if (defaultImageIndex < 0 || defaultImageIndex >= files.size()) {
                System.err.println("Invalid default image index: " + defaultImageIndex);
                defaultImageIndex = 0; // Default to first image
            }
            
            // Parse birth data from JSON string using ObjectMapper
            BirthCreateRequest request = objectMapper.readValue(birthDataJson, BirthCreateRequest.class);
            System.out.println("Parsed request: " + request);
            
            // Validate required fields
            if (request.getBirthDate() == null || request.getAnimalType() == null || request.getAnimalType().trim().isEmpty()) {
                System.err.println("Missing required fields: birthDate=" + request.getBirthDate() + ", animalType=" + request.getAnimalType());
                return ResponseEntity.badRequest().build();
            }
            
            // Create the animal first
            Animal animal = new Animal();
            animal.setName(""); // Set empty name
            animal.setType(request.getAnimalType());
            animal.setAge(request.getAnimalAge());
            animal.setGender(request.getAnimalGender());
            animal.setOwnershipType("غنمي"); // Set to "Owned" as requested
            animal.setWeight(request.getAnimalWeight());
            animal.setHealthStatus(request.getAnimalHealthStatus());
            
            Animal savedAnimal = animalRepository.save(animal);
            
            // Create the birth record immediately WITHOUT waiting for image processing
            Birth birth = new Birth();
            birth.setBirthDate(request.getBirthDate());
            birth.setAnimalBarcode(savedAnimal.getBarcode());
            // Set empty images initially - will be updated when async processing completes
            birth.setImages("{}");
            birth.setDefaultImage(null); // Will be set after async processing

            Birth savedBirth = birthRepository.save(birth);
            
            System.out.println("Birth record created with ID: " + savedBirth.getId());
            System.out.println("Starting async processing for all " + files.size() + " images...");
            
            // Return response immediately - don't wait for file reading
            // Read file bytes in background thread (non-blocking, but starts immediately)
            final Long birthId = savedBirth.getId();
            final int defaultIdx = defaultImageIndex;
            
            // Use dedicated executor to read bytes immediately in background
            // This doesn't block the response, but reads while request is still active
            fileReadingExecutor.execute(() -> {
                try {
                    List<FileData> fileDataList = new ArrayList<>();
                    
                    System.out.println("Background thread: Reading " + files.size() + " files...");
                    
                    for (MultipartFile file : files) {
                        if (file == null || file.isEmpty()) {
                            continue;
                        }
                        
                        try {
                            // Read bytes immediately while request is still active
                            byte[] fileBytes = file.getBytes();
                            String originalFilename = file.getOriginalFilename();
                            String contentType = file.getContentType();
                            
                            fileDataList.add(new FileData(fileBytes, originalFilename, contentType));
                            System.out.println("Background thread: Read file: " + originalFilename + " (" + fileBytes.length + " bytes)");
                        } catch (Exception e) {
                            System.err.println("Error reading file bytes in background: " + e.getMessage());
                            e.printStackTrace();
                        }
                    }
                    
                    if (fileDataList.isEmpty()) {
                        System.err.println("No files were read successfully");
                    } else {
                        System.out.println("Background thread: Successfully read " + fileDataList.size() + " files, starting image processing...");
                        
                        // Process ALL images asynchronously using file data
                        asyncImageProcessingService.processAllImagesFromBytes(
                            birthId,
                            fileDataList,
                            defaultIdx
                        );
                    }
                } catch (Exception ex) {
                    System.err.println("Error in background file reading: " + ex.getMessage());
                    ex.printStackTrace();
                }
            });

            // Return response immediately - don't wait for file reading or processing
            return ResponseEntity.created(URI.create("/api/births/" + savedBirth.getId())).body(savedBirth);
            
        } catch (Exception e) {
            System.err.println("Error processing birth with images: " + e.getMessage());
            e.printStackTrace(); // Log the exception
            return ResponseEntity.badRequest().build();
        }
    }
    

    @PutMapping("/{id}")
    public ResponseEntity<Birth> update(@PathVariable Long id, @RequestBody Birth birth) {
        return birthRepository.findById(id)
                .map(existing -> {
                    existing.setBirthDate(birth.getBirthDate());
                    existing.setAnimalBarcode(birth.getAnimalBarcode());
                    return ResponseEntity.ok(birthRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/default-image")
    public ResponseEntity<Birth> updateDefaultImage(@PathVariable Long id, @RequestBody String defaultImagePath) {
        return birthRepository.findById(id)
                .map(existing -> {
                    existing.setDefaultImage(defaultImagePath);
                    return ResponseEntity.ok(birthRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!birthRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        birthRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // Inner class for request body
    public static class BirthCreateRequest {
        private java.time.LocalDate birthDate;
        
        // Animal data
        private String animalType;
        private Integer animalAge;
        private String animalGender;
        private Double animalWeight;
        private String animalHealthStatus;

        // Getters and Setters
        public java.time.LocalDate getBirthDate() { return birthDate; }
        public void setBirthDate(java.time.LocalDate birthDate) { this.birthDate = birthDate; }
        
        public String getAnimalType() { return animalType; }
        public void setAnimalType(String animalType) { this.animalType = animalType; }
        
        public Integer getAnimalAge() { return animalAge; }
        public void setAnimalAge(Integer animalAge) { this.animalAge = animalAge; }
        
        public String getAnimalGender() { return animalGender; }
        public void setAnimalGender(String animalGender) { this.animalGender = animalGender; }
        
        public Double getAnimalWeight() { return animalWeight; }
        public void setAnimalWeight(Double animalWeight) { this.animalWeight = animalWeight; }
        
        public String getAnimalHealthStatus() { return animalHealthStatus; }
        public void setAnimalHealthStatus(String animalHealthStatus) { this.animalHealthStatus = animalHealthStatus; }
        
        @Override
        public String toString() {
            return "BirthCreateRequest{" +
                    "birthDate=" + birthDate +
                    ", animalType='" + animalType + '\'' +
                    ", animalAge=" + animalAge +
                    ", animalGender='" + animalGender + '\'' +
                    ", animalWeight=" + animalWeight +
                    ", animalHealthStatus='" + animalHealthStatus + '\'' +
                    '}';
        }
    }
    
    // Helper class to store file data for async processing
    public static class FileData {
        private byte[] bytes;
        private String originalFilename;
        private String contentType;
        
        public FileData(byte[] bytes, String originalFilename, String contentType) {
            this.bytes = bytes;
            this.originalFilename = originalFilename;
            this.contentType = contentType;
        }
        
        public byte[] getBytes() { return bytes; }
        public String getOriginalFilename() { return originalFilename; }
        public String getContentType() { return contentType; }
    }
}

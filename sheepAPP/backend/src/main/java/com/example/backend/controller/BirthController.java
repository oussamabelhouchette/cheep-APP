package com.example.backend.controller;

import com.example.backend.model.Animal;
import com.example.backend.model.Birth;
import com.example.backend.repository.AnimalRepository;
import com.example.backend.repository.AnimalTypeRepository;
import com.example.backend.repository.BirthRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/births")
@CrossOrigin(origins = "http://localhost:4200")
public class BirthController {
    private final BirthRepository birthRepository;
    private final AnimalRepository animalRepository;
    private final AnimalTypeRepository animalTypeRepository;

    public BirthController(BirthRepository birthRepository, AnimalRepository animalRepository, AnimalTypeRepository animalTypeRepository) {
        this.birthRepository = birthRepository;
        this.animalRepository = animalRepository;
        this.animalTypeRepository = animalTypeRepository;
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
    }
}

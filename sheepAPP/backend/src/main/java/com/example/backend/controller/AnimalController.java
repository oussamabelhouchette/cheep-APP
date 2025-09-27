package com.example.backend.controller;

import com.example.backend.model.Animal;
import com.example.backend.repository.AnimalRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/animals")
@CrossOrigin(origins = "http://localhost:4200")
public class AnimalController {
    private final AnimalRepository animalRepository;

    public AnimalController(AnimalRepository animalRepository) {
        this.animalRepository = animalRepository;
    }

    @GetMapping
    public List<Animal> findAll() {
        return animalRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Animal> findById(@PathVariable Long id) {
        return animalRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/barcode/{barcode}")
    public ResponseEntity<Animal> findByBarcode(@PathVariable String barcode) {
        return animalRepository.findByBarcode(barcode)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/search")
    public List<Animal> search(@RequestParam(required = false) String barcode,
                              @RequestParam(required = false) String type,
                              @RequestParam(required = false) String ownershipType) {
        // If all parameters are null or empty, return all animals
        if ((barcode == null || barcode.trim().isEmpty()) &&
            (type == null || type.trim().isEmpty()) &&
            (ownershipType == null || ownershipType.trim().isEmpty())) {
            return animalRepository.findAll();
        }
        
        return animalRepository.findByFilters(
            (barcode != null && !barcode.trim().isEmpty()) ? barcode.trim() : null,
            (type != null && !type.trim().isEmpty()) ? type.trim() : null,
            (ownershipType != null && !ownershipType.trim().isEmpty()) ? ownershipType.trim() : null
        );
    }

    @PostMapping
    public ResponseEntity<Animal> create(@RequestBody Animal animal) {
        // Barcode will be auto-generated in the entity constructor
        Animal saved = animalRepository.save(animal);
        return ResponseEntity.created(URI.create("/api/animals/" + saved.getId())).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Animal> update(@PathVariable Long id, @RequestBody Animal animal) {
        return animalRepository.findById(id)
                .map(existing -> {
                    // Don't update barcode - it's immutable
                    existing.setName(animal.getName());
                    existing.setType(animal.getType());
                    existing.setAge(animal.getAge());
                    existing.setGender(animal.getGender());
                    existing.setOwnershipType(animal.getOwnershipType());
                    existing.setWeight(animal.getWeight());
                    existing.setHealthStatus(animal.getHealthStatus());
                    return ResponseEntity.ok(animalRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!animalRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        animalRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}

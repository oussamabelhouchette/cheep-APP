package com.example.backend.controller;

import com.example.backend.model.AnimalType;
import com.example.backend.repository.AnimalTypeRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/animal-types")
@CrossOrigin(origins = "http://localhost:4200")
public class AnimalTypeController {
    private final AnimalTypeRepository animalTypeRepository;

    public AnimalTypeController(AnimalTypeRepository animalTypeRepository) {
        this.animalTypeRepository = animalTypeRepository;
    }

    @GetMapping
    public List<AnimalType> findAll() {
        return animalTypeRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<AnimalType> findById(@PathVariable Long id) {
        return animalTypeRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<AnimalType> create(@RequestBody AnimalType animalType) {
        AnimalType saved = animalTypeRepository.save(animalType);
        return ResponseEntity.created(URI.create("/api/animal-types/" + saved.getId())).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<AnimalType> update(@PathVariable Long id, @RequestBody AnimalType animalType) {
        return animalTypeRepository.findById(id)
                .map(existing -> {
                    existing.setName(animalType.getName());
                    return ResponseEntity.ok(animalTypeRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!animalTypeRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        animalTypeRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}

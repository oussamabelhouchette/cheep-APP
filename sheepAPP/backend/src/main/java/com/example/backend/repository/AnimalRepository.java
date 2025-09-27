package com.example.backend.repository;

import com.example.backend.model.Animal;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AnimalRepository extends JpaRepository<Animal, Long> {
    Optional<Animal> findByBarcode(String barcode);
}

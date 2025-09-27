package com.example.backend.repository;

import com.example.backend.model.Birth;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BirthRepository extends JpaRepository<Birth, Long> {
    List<Birth> findByAnimalBarcode(String animalBarcode);
}

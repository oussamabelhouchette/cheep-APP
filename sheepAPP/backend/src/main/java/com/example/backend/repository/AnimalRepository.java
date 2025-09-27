package com.example.backend.repository;

import com.example.backend.model.Animal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface AnimalRepository extends JpaRepository<Animal, Long> {
    Optional<Animal> findByBarcode(String barcode);
    
    @Query("SELECT a FROM Animal a WHERE " +
           "(:barcode IS NULL OR LOWER(a.barcode) LIKE LOWER(CONCAT('%', :barcode, '%'))) AND " +
           "(:type IS NULL OR LOWER(a.type) LIKE LOWER(CONCAT('%', :type, '%'))) AND " +
           "(:ownershipType IS NULL OR LOWER(a.ownershipType) LIKE LOWER(CONCAT('%', :ownershipType, '%')))")
    List<Animal> findByFilters(@Param("barcode") String barcode, 
                              @Param("type") String type, 
                              @Param("ownershipType") String ownershipType);
}

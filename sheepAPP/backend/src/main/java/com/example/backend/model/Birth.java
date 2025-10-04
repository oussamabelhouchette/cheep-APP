package com.example.backend.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "births")
public class Birth {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDate birthDate;
    private String animalBarcode;
    private String images; // JSON string of image URLs
    private LocalDateTime creationDate;

    // Default constructor
    public Birth() {
        this.creationDate = LocalDateTime.now();
    }

    // Constructor
    public Birth(LocalDate birthDate, String animalBarcode) {
        this();
        this.birthDate = birthDate;
        this.animalBarcode = animalBarcode;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public LocalDate getBirthDate() {
        return birthDate;
    }

    public void setBirthDate(LocalDate birthDate) {
        this.birthDate = birthDate;
    }

    public String getAnimalBarcode() {
        return animalBarcode;
    }

    public void setAnimalBarcode(String animalBarcode) {
        this.animalBarcode = animalBarcode;
    }

    public LocalDateTime getCreationDate() {
        return creationDate;
    }

    public void setCreationDate(LocalDateTime creationDate) {
        this.creationDate = creationDate;
    }

    public String getImages() {
        return images;
    }

    public void setImages(String images) {
        this.images = images;
    }
}

package com.example.backend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "animals")
public class Animal {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String barcode;

    private String name;
    private String type;
    private Integer age;
    private String gender; // "Female" or "Male"
    private String ownershipType; // "غنمي" (Owned) or "مشري" (Purchased)
    private Double weight;
    private String healthStatus; // e.g., "Healthy", "Sick", "Injured"

    // Default constructor
    public Animal() {
        this.barcode = generateBarcode();
    }

    // Constructor without barcode (it will be auto-generated)
    public Animal(String name, String type, Integer age, String gender, String ownershipType, Double weight, String healthStatus) {
        this();
        this.name = name;
        this.type = type;
        this.age = age;
        this.gender = gender;
        this.ownershipType = ownershipType;
        this.weight = weight;
        this.healthStatus = healthStatus;
    }

    // Auto-generate barcode using numeric only
    private String generateBarcode() {
        // Generate 8-digit numeric barcode starting with "ANM"
        StringBuilder barcode = new StringBuilder("ANM");
        for (int i = 0; i < 8; i++) {
            barcode.append((int) (Math.random() * 10));
        }
        return barcode.toString();
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getBarcode() {
        return barcode;
    }

    // Barcode cannot be updated once set
    public void setBarcode(String barcode) {
        if (this.barcode == null) {
            this.barcode = barcode;
        }
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public Integer getAge() {
        return age;
    }

    public void setAge(Integer age) {
        this.age = age;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public String getOwnershipType() {
        return ownershipType;
    }

    public void setOwnershipType(String ownershipType) {
        this.ownershipType = ownershipType;
    }

    public Double getWeight() {
        return weight;
    }

    public void setWeight(Double weight) {
        this.weight = weight;
    }

    public String getHealthStatus() {
        return healthStatus;
    }

    public void setHealthStatus(String healthStatus) {
        this.healthStatus = healthStatus;
    }
}

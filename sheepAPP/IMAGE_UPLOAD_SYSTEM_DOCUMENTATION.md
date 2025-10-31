# Image Upload and Management System Documentation

## Table of Contents
1. [Overview](#overview)
2. [System Architecture](#system-architecture)
3. [Backend Implementation](#backend-implementation)
4. [Frontend Implementation](#frontend-implementation)
5. [Database Schema](#database-schema)
6. [File Storage Structure](#file-storage-structure)
7. [Image Processing Flow](#image-processing-flow)
8. [API Endpoints](#api-endpoints)
9. [Key Components](#key-components)
10. [Usage Guide](#usage-guide)

---

## Overview

This document describes the implementation of a comprehensive image upload and management system for the Animal Farm Management Platform. The system allows users to:

- Upload multiple images per birth record
- Automatically generate thumbnails and medium-sized images
- Select a default image to display in the list view
- View all images in a gallery modal
- Store image metadata in JSON format in the database

### Key Features
- **Multiple Image Support**: Upload one or more images per birth record
- **Automatic Image Processing**: Creates original, thumbnail (150x150), and medium (400x400) versions
- **Default Image Selection**: Users can choose which image appears as thumbnail in the list
- **Compact JSON Storage**: Efficient storage of image paths in database
- **Full Gallery View**: Modal displaying all images in medium size
- **RESTful API**: Clean API design for image management

---

## System Architecture

### Technology Stack

**Backend:**
- Spring Boot 3.3.4
- Java 17
- H2 Database (in-memory)
- Thumbnailator library for image processing
- Jackson for JSON serialization

**Frontend:**
- Angular 17
- Angular Material UI Components
- RxJS for reactive programming
- TypeScript

### Architecture Diagram

```
┌─────────────────┐
│  Angular App    │
│  (Frontend)     │
└────────┬────────┘
         │ HTTP POST (multipart/form-data)
         │
         ▼
┌─────────────────┐
│  Spring Boot    │
│  Controller     │
└────────┬────────┘
         │
         ├──► ImageService
         │    ├── Process Images
         │    ├── Create Thumbnails
         │    └── Generate JSON
         │
         ├──► BirthRepository
         │    └── Save to Database
         │
         └──► File System
              └── Store Images
```

---

## Backend Implementation

### 1. Database Model - Birth.java

**Location:** `sheepAPP/backend/src/main/java/com/example/backend/model/Birth.java`

**Purpose:** Entity class representing a birth record with image metadata.

**Key Fields:**
```java
@Id
@GeneratedValue(strategy = GenerationType.IDENTITY)
private Long id;

private LocalDate birthDate;
private String animalBarcode;

@Column(columnDefinition = "TEXT")  // TEXT column for long JSON strings
private String images;  // JSON string: {"o": [...], "t": [...], "m": [...]}

private String defaultImage;  // Path to default thumbnail for list display
private LocalDateTime creationDate;
```

**Design Decisions:**
- `images` field uses `TEXT` column type to accommodate long JSON strings (up to 65KB)
- JSON structure uses compact keys: `o` (original), `t` (thumbnail), `m` (medium)
- `defaultImage` stores the selected thumbnail path for quick list access

### 2. ImageService.java

**Location:** `sheepAPP/backend/src/main/java/com/example/backend/service/ImageService.java`

**Purpose:** Handles image processing, storage, and JSON generation.

**Key Methods:**

#### `processAndStoreImages()`
```java
public ImageSet processAndStoreImages(
    List<MultipartFile> files, 
    String entityType, 
    String entityIdentifier
) throws IOException
```

**Process Flow:**
1. Iterates through uploaded files
2. Generates unique filenames using UUID
3. Creates directory structure: `uploads/{entityType}/{year}/{month}/`
4. Saves original image
5. Creates thumbnail (150x150px) using Thumbnailator
6. Creates medium version (400x400px) using Thumbnailator
7. Stores relative paths in lists
8. Returns `ImageSet` DTO with all paths

**Image Processing:**
- Uses Thumbnailator library for high-quality resizing
- Maintains aspect ratio
- Applies automatic cropping for square thumbnails
- Uses JPEG format for all processed images

#### `createImagesJson()`
```java
public String createImagesJson(
    List<String> originalImages,
    List<String> thumbnailImages,
    List<String> mediumImages
)
```

**Purpose:** Creates compact JSON structure for database storage.

**JSON Format:**
```json
{
  "o": ["births/2025/10/image1_original.jpg", "births/2025/10/image2_original.jpg"],
  "t": ["births/2025/10/image1_thumbnail.jpg", "births/2025/10/image2_thumbnail.jpg"],
  "m": ["births/2025/10/image1_medium.jpg", "births/2025/10/image2_medium.jpg"]
}
```

**Why Compact Format:**
- Reduces database storage size
- Faster JSON parsing
- Still human-readable
- Saves ~30% space compared to full key names

### 3. BirthController.java

**Location:** `sheepAPP/backend/src/main/java/com/example/backend/controller/BirthController.java`

**Purpose:** REST controller handling birth record creation with images.

#### Endpoint: `POST /api/births/with-images`

**Request Format:**
- Content-Type: `multipart/form-data`
- Parameters:
  - `birthData`: JSON string containing birth and animal information
  - `files`: Array of image files

**Processing Steps:**
1. Receives multipart form data
2. Parses `birthData` JSON using ObjectMapper
3. Validates required fields
4. Creates Animal entity first (generates barcode)
5. Processes images using ImageService
6. Creates Birth entity with:
   - Parsed birth date
   - Animal barcode
   - JSON string of all images
   - Default image (first thumbnail)
7. Saves to database
8. Returns created Birth entity

**Error Handling:**
- Validates file presence
- Validates required fields
- Catches and logs exceptions
- Returns appropriate HTTP status codes

#### Endpoint: `PUT /api/births/{id}/default-image`

**Purpose:** Updates the default image for a birth record.

**Request:** JSON string containing the image path

**Response:** Updated Birth entity

### 4. FileController.java

**Location:** `sheepAPP/backend/src/main/java/com/example/backend/controller/FileController.java`

**Purpose:** Serves uploaded images as static files.

**Endpoint:** `GET /uploads/**`

**Functionality:**
- Maps `/uploads/**` requests to local file system
- Serves files with proper content-type headers
- Handles missing files gracefully
- Supports images, thumbnails, and medium versions

### 5. Configuration Files

#### application.properties
```properties
# File Upload Configuration
spring.servlet.multipart.enabled=true
spring.servlet.multipart.max-file-size=10MB
spring.servlet.multipart.max-request-size=50MB

# Custom upload directory
app.upload.dir=./uploads
app.upload.births.path=births
app.upload.animals.path=animals
```

#### FileUploadConfig.java
**Purpose:** Ensures upload directory exists on application startup.

**Implementation:**
- Creates `./uploads` directory if it doesn't exist
- Creates subdirectories for different entity types
- Handles directory creation errors gracefully

---

## Frontend Implementation

### 1. Birth Model - birth.ts

**Location:** `sheepAPP/frontend/src/app/models/birth.ts`

**Interfaces:**
```typescript
export interface Birth {
  id?: number;
  birthDate: string;
  animalBarcode?: string;
  images?: string;  // JSON string
  defaultImage?: string;  // Path to default thumbnail
  creationDate?: string;
}

export interface BirthCreateRequest {
  birthDate: string;
  images?: File[];  // Image files to upload
  animalType: string;
  animalAge: number;
  animalGender: string;
  animalWeight: number;
  animalHealthStatus: string;
}
```

### 2. BirthService - birth.service.ts

**Location:** `sheepAPP/frontend/src/app/services/birth.service.ts`

#### Method: `createWithImages()`
```typescript
createWithImages(
  birthRequest: BirthCreateRequest, 
  files: File[]
): Observable<Birth>
```

**Process:**
1. Creates `FormData` object
2. Converts `birthRequest` to JSON string
3. Appends JSON as `birthData` parameter
4. Appends each file as `files` parameter
5. Sends POST request to `/api/births/with-images`
6. Returns Observable<Birth>

**Why FormData:**
- Required for multipart file uploads
- Allows mixing JSON data and binary files
- Standard approach for file uploads in web applications

#### Method: `updateDefaultImage()`
```typescript
updateDefaultImage(
  id: number, 
  defaultImagePath: string
): Observable<Birth>
```

**Purpose:** Updates the default image for a birth record.

### 3. BirthsComponent - births.component.ts

**Location:** `sheepAPP/frontend/src/app/births/births.component.ts`

**Key Methods:**

#### `save()`
- Calculates animal age from birth date
- Checks if images are present
- Calls `createWithImages()` if images exist
- Calls `create()` if no images
- Reloads list after successful creation

#### `getImageThumbnail()`
```typescript
getImageThumbnail(birth: Birth): string | null
```

**Logic:**
1. Checks `defaultImage` field first (fastest)
2. Parses `images` JSON if no default
3. Extracts first thumbnail from compact format (`t` key)
4. Falls back to old format (`thumbnail` key) for compatibility
5. Returns full URL: `http://localhost:8080/uploads/{path}`

#### `getImageList()`
```typescript
getImageList(images: string | undefined): string[]
```

**Purpose:** Extracts all thumbnail paths from JSON for gallery display.

**Logic:**
1. Parses JSON string
2. Checks for compact format (`t` array)
3. Falls back to old format (`thumbnail` array)
4. Returns array of image paths

#### `selectDefaultImage()`
- Opens `DefaultImageSelectorComponent` modal
- Displays all uploaded images
- Allows user to select default
- Updates backend on selection
- Reloads list to show changes

#### `navigateToAnimalProfile()`
- Opens `ImageModalComponent` with all images
- Displays images in medium size
- Shows animal barcode in header

### 4. BirthsComponent Template - births.component.html

**Key Features:**

#### Image Upload Section
```html
<input type="file" #fileInput 
       (change)="onFileSelected($event)" 
       multiple 
       accept="image/*" 
       style="display: none;">
<button (click)="fileInput.click()">
  Upload Images
</button>
```

**Design:**
- Hidden file input (better UX)
- Multiple file selection enabled
- Image filter applied
- File count display

#### Table Display
- Shows default thumbnail image
- Displays image count badge if multiple images
- Actions column with:
  - View button (eye icon) - opens gallery
  - Star button - selects default image
  - Delete button

### 5. ImageModalComponent - image-modal.component.ts

**Location:** `sheepAPP/frontend/src/app/components/image-modal/image-modal.component.ts`

**Purpose:** Displays all images in a gallery view.

**Features:**
- Grid layout for images
- Medium-sized image display
- Click to zoom (opens original in new tab)
- Responsive design
- Translation support

**Methods:**
- `getImageUrl()`: Converts thumbnail path to medium path
- `getOriginalImageUrl()`: Converts to original path
- `openFullscreen()`: Opens original image in new tab

### 6. DefaultImageSelectorComponent - default-image-selector.component.ts

**Location:** `sheepAPP/frontend/src/app/components/default-image-selector/default-image-selector.component.ts`

**Purpose:** Allows users to select default image from uploaded images.

**Features:**
- Grid display of all thumbnails
- Visual selection indicator
- Current default badge
- Save/Cancel actions
- Translation support

**Data Flow:**
1. Receives array of image paths
2. Displays thumbnails in grid
3. User clicks to select
4. Returns selected path on save
5. Parent component updates backend

---

## Database Schema

### Births Table

```sql
CREATE TABLE births (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    birth_date DATE NOT NULL,
    animal_barcode VARCHAR(255),
    images TEXT,  -- JSON string with all image paths
    default_image VARCHAR(255),  -- Path to default thumbnail
    creation_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Column Details:**
- `images`: TEXT type allows up to 65KB of JSON data
- `default_image`: VARCHAR(255) for quick access
- Indexed on `animal_barcode` for fast lookups

### Image Path Storage Format

**JSON Structure:**
```json
{
  "o": [
    "births/2025/10/birth_1759589080144_b7132d47_original.jpeg"
  ],
  "t": [
    "births/2025/10/birth_1759589080144_b7132d47_thumbnail.jpg"
  ],
  "m": [
    "births/2025/10/birth_1759589080144_b7132d47_medium.jpg"
  ]
}
```

**Path Structure:**
- `{entityType}/{year}/{month}/{filename}`
- Example: `births/2025/10/birth_1759589080144_b7132d47_thumbnail.jpg`

---

## File Storage Structure

### Directory Layout

```
uploads/
├── births/
│   ├── 2025/
│   │   ├── 10/
│   │   │   ├── birth_1759589080144_b7132d47_original.jpeg
│   │   │   ├── birth_1759589080144_b7132d47_thumbnail.jpg
│   │   │   ├── birth_1759589080144_b7132d47_medium.jpg
│   │   │   ├── birth_1759589080144_8d6a6741_original.jpeg
│   │   │   ├── birth_1759589080144_8d6a6741_thumbnail.jpg
│   │   │   └── birth_1759589080144_8d6a6741_medium.jpg
│   │   └── 11/
│   └── 2026/
└── animals/
    └── ...
```

### File Naming Convention

**Format:** `{entityType}_{timestamp}_{uuid}_{suffix}.{ext}`

**Examples:**
- Original: `birth_1759589080144_b7132d47_original.jpeg`
- Thumbnail: `birth_1759589080144_b7132d47_thumbnail.jpg`
- Medium: `birth_1759589080144_b7132d47_medium.jpg`

**Why This Structure:**
- Organized by year/month for easy maintenance
- Unique filenames prevent conflicts
- Easy to locate files by date
- Scalable for large volumes

---

## Image Processing Flow

### Complete Flow Diagram

```
1. User selects images in frontend
   ↓
2. Frontend creates FormData with:
   - birthData (JSON)
   - files (File[])
   ↓
3. POST /api/births/with-images
   ↓
4. Backend receives multipart data
   ↓
5. Parse birthData JSON
   ↓
6. Create Animal entity
   ↓
7. For each uploaded file:
   ├── Generate unique filename
   ├── Create directory structure
   ├── Save original image
   ├── Create thumbnail (150x150)
   ├── Create medium (400x400)
   └── Store paths
   ↓
8. Generate JSON with all paths
   ↓
9. Create Birth entity:
   ├── Set birthDate
   ├── Set animalBarcode
   ├── Set images (JSON string)
   └── Set defaultImage (first thumbnail)
   ↓
10. Save to database
   ↓
11. Return Birth entity
   ↓
12. Frontend displays thumbnail in list
```

### Image Processing Details

**Thumbnail Creation:**
- Size: 150x150 pixels
- Format: JPEG
- Quality: High
- Aspect ratio: Maintained (may crop)

**Medium Image Creation:**
- Size: 400x400 pixels
- Format: JPEG
- Quality: High
- Aspect ratio: Maintained

**Library Used:** Thumbnailator
- High-quality image processing
- Easy to use API
- Handles various image formats
- Automatic format conversion

---

## API Endpoints

### 1. Create Birth with Images
**Endpoint:** `POST /api/births/with-images`

**Request:**
```
Content-Type: multipart/form-data

Parameters:
- birthData: JSON string
  {
    "birthDate": "2025-10-04",
    "animalType": "Sheep",
    "animalAge": 0,
    "animalGender": "Female",
    "animalWeight": 5.5,
    "animalHealthStatus": "Healthy"
  }
- files: File[] (image files)
```

**Response:**
```json
{
  "id": 1,
  "birthDate": "2025-10-04",
  "animalBarcode": "1234567890",
  "images": "{\"o\":[...],\"t\":[...],\"m\":[...]}",
  "defaultImage": "births/2025/10/image_thumbnail.jpg",
  "creationDate": "2025-10-04T10:30:00"
}
```

### 2. Update Default Image
**Endpoint:** `PUT /api/births/{id}/default-image`

**Request:**
```
Content-Type: application/json
Body: "births/2025/10/image_thumbnail.jpg"
```

**Response:**
```json
{
  "id": 1,
  "defaultImage": "births/2025/10/image_thumbnail.jpg",
  ...
}
```

### 3. Get All Births
**Endpoint:** `GET /api/births`

**Response:**
```json
[
  {
    "id": 1,
    "birthDate": "2025-10-04",
    "animalBarcode": "1234567890",
    "images": "{...}",
    "defaultImage": "births/2025/10/image_thumbnail.jpg",
    ...
  }
]
```

### 4. Serve Image Files
**Endpoint:** `GET /uploads/{path}`

**Example:** `GET /uploads/births/2025/10/image_thumbnail.jpg`

**Response:** Image file with appropriate content-type

---

## Key Components

### Backend Components

| Component | Purpose | Key Responsibilities |
|-----------|---------|---------------------|
| `Birth.java` | Entity Model | Stores birth record with image metadata |
| `ImageService.java` | Image Processing | Handles image upload, processing, storage |
| `BirthController.java` | REST API | Handles HTTP requests for birth operations |
| `FileController.java` | Static Files | Serves uploaded images |
| `FileUploadConfig.java` | Configuration | Ensures upload directories exist |
| `ImageSet.java` | DTO | Transfers image path data between layers |

### Frontend Components

| Component | Purpose | Key Responsibilities |
|-----------|---------|---------------------|
| `BirthsComponent` | Main View | Displays births list, handles form submission |
| `ImageModalComponent` | Gallery View | Displays all images in modal |
| `DefaultImageSelectorComponent` | Image Selection | Allows user to select default image |
| `BirthService` | API Client | Communicates with backend API |
| `birth.ts` | Data Models | TypeScript interfaces for type safety |

---

## Usage Guide

### For Developers

#### Adding Image Upload to New Entity

1. **Update Entity Model:**
   ```java
   @Column(columnDefinition = "TEXT")
   private String images;
   private String defaultImage;
   ```

2. **Create Controller Endpoint:**
   ```java
   @PostMapping(value = "/with-images", consumes = "multipart/form-data")
   public ResponseEntity<Entity> createWithImages(
       @RequestParam("data") String dataJson,
       @RequestParam("files") List<MultipartFile> files
   ) {
       // Process images
       ImageSet imageSet = imageService.processAndStoreImages(
           files, "entityType", "identifier"
       );
       // Create entity with images
   }
   ```

3. **Update Frontend Service:**
   ```typescript
   createWithImages(data: Data, files: File[]): Observable<Entity> {
       const formData = new FormData();
       formData.append('data', JSON.stringify(data));
       files.forEach(f => formData.append('files', f));
       return this.http.post<Entity>(`${this.baseUrl}/with-images`, formData);
   }
   ```

### For Users

#### Uploading Images
1. Fill in birth form fields
2. Click "Upload Images" button
3. Select one or more image files
4. Click "Add Birth Record"
5. System automatically processes images

#### Selecting Default Image
1. Find birth record in list
2. Click star icon (⭐) in actions column
3. Select desired image from grid
4. Click "Set as Default"
5. Thumbnail updates in list

#### Viewing All Images
1. Find birth record in list
2. Click eye icon (👁️) in actions column
3. View all images in gallery modal
4. Click image to view full size

---

## Technical Decisions & Rationale

### 1. Why JSON Storage Instead of Separate Table?

**Decision:** Store image paths as JSON string in `images` column.

**Rationale:**
- Simpler data model (one table vs. multiple)
- Faster queries (no joins needed)
- Atomic updates (all images in one field)
- Easier to serialize/deserialize
- Sufficient for current use case

**Trade-off:** Harder to query individual images, but not needed for current requirements.

### 2. Why Compact JSON Keys?

**Decision:** Use `o`, `t`, `m` instead of `original`, `thumbnail`, `medium`.

**Rationale:**
- Reduces storage size by ~30%
- Faster JSON parsing
- Still readable with comments
- Database TEXT column has limits

**Trade-off:** Less readable, but documented and consistent.

### 3. Why Multiple Image Sizes?

**Decision:** Store original, thumbnail, and medium versions.

**Rationale:**
- Thumbnails: Fast list loading, less bandwidth
- Medium: Good gallery view, balanced quality/size
- Original: Full quality when needed
- Reduces server processing on each request

**Trade-off:** More storage space, but better performance.

### 4. Why Directory Structure by Date?

**Decision:** Organize files as `{type}/{year}/{month}/`.

**Rationale:**
- Easy to locate files by date
- Prevents too many files in one directory
- Easy backup/archival by date
- Natural partitioning

**Trade-off:** Slightly more complex path handling.

### 5. Why UUID in Filenames?

**Decision:** Include UUID in filename: `{entity}_{timestamp}_{uuid}_{suffix}`.

**Rationale:**
- Prevents filename conflicts
- Unique identification
- Easy to trace back to source
- Thread-safe generation

**Trade-off:** Longer filenames, but ensures uniqueness.

---

## Error Handling

### Backend Error Handling

**Validation Errors:**
- Missing required fields → 400 Bad Request
- Invalid file format → 400 Bad Request
- File too large → 400 Bad Request (configurable limit)

**Processing Errors:**
- Image processing failure → 500 Internal Server Error
- Database errors → 500 Internal Server Error
- File system errors → 500 Internal Server Error

**All errors logged with:**
- Error message
- Stack trace
- Request details

### Frontend Error Handling

**Network Errors:**
- Display user-friendly error messages
- Log to console for debugging
- Retry mechanism (future enhancement)

**Validation Errors:**
- Form validation before submission
- Clear error messages
- Highlight invalid fields

---

## Performance Considerations

### Optimizations Implemented

1. **Default Image Field:**
   - Stores thumbnail path separately
   - Avoids JSON parsing for list display
   - Faster list loading

2. **Compact JSON:**
   - Smaller database storage
   - Faster JSON parsing
   - Less network transfer

3. **Pre-generated Sizes:**
   - No on-the-fly resizing
   - Serves appropriate size directly
   - Reduces server load

4. **Directory Structure:**
   - Efficient file system access
   - Prevents directory bloat
   - Easy maintenance

### Future Optimizations

1. **Image CDN:**
   - Move images to CDN
   - Faster global access
   - Reduced server load

2. **Lazy Loading:**
   - Load images on demand
   - Improve initial page load
   - Better mobile experience

3. **Caching:**
   - Cache processed images
   - Reduce redundant processing
   - Faster subsequent requests

4. **Image Compression:**
   - Further optimize file sizes
   - Maintain quality
   - Reduce storage costs

---

## Security Considerations

### Current Implementation

1. **File Type Validation:**
   - Accept only image files
   - Check file extensions
   - Validate MIME types

2. **File Size Limits:**
   - Max 10MB per file
   - Max 50MB per request
   - Prevents DoS attacks

3. **Path Sanitization:**
   - Normalize file paths
   - Prevent directory traversal
   - Validate against allowed paths

### Future Enhancements

1. **Authentication:**
   - Require user authentication
   - Authorize image access
   - Audit image uploads

2. **Malware Scanning:**
   - Scan uploaded files
   - Block malicious content
   - Quarantine suspicious files

3. **Image Validation:**
   - Verify actual image content
   - Check image dimensions
   - Validate image integrity

---

## Testing Recommendations

### Unit Tests

1. **ImageService Tests:**
   - Test image processing
   - Verify thumbnail creation
   - Test JSON generation
   - Test path parsing

2. **BirthController Tests:**
   - Test multipart parsing
   - Test validation
   - Test error handling
   - Test success scenarios

### Integration Tests

1. **End-to-End Flow:**
   - Upload images
   - Verify storage
   - Check database entries
   - Verify image serving

2. **API Tests:**
   - Test all endpoints
   - Verify responses
   - Test error cases
   - Test edge cases

### Manual Testing Checklist

- [ ] Upload single image
- [ ] Upload multiple images
- [ ] Select default image
- [ ] View gallery modal
- [ ] Delete birth record
- [ ] Test with large images
- [ ] Test with invalid files
- [ ] Test with missing data
- [ ] Test image serving
- [ ] Test mobile responsiveness

---

## Conclusion

This image upload and management system provides a robust, scalable solution for handling multiple images per birth record. The implementation follows best practices for:

- **Code Organization:** Clear separation of concerns
- **Performance:** Optimized for speed and efficiency
- **User Experience:** Intuitive interface and workflows
- **Maintainability:** Well-documented and structured code
- **Scalability:** Designed to handle growth

The system is production-ready and can be extended for other entities in the application.

---

## Appendix: File Reference

### Backend Files
- `Birth.java` - Entity model
- `ImageService.java` - Image processing service
- `BirthController.java` - REST controller
- `FileController.java` - Static file serving
- `FileUploadConfig.java` - Configuration
- `ImageSet.java` - DTO class
- `application.properties` - Configuration

### Frontend Files
- `birth.ts` - TypeScript interfaces
- `birth.service.ts` - API service
- `births.component.ts` - Main component
- `births.component.html` - Template
- `births.component.css` - Styles
- `image-modal.component.ts` - Gallery modal
- `default-image-selector.component.ts` - Image selector

---

**Document Version:** 1.0  
**Last Updated:** October 2025  
**Author:** Development Team


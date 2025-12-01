# Design Document

## Overview

Hệ thống CMS Backend được xây dựng với Node.js, sử dụng Express.js framework và MySQL/PostgreSQL database. Hệ thống theo kiến trúc RESTful API, tách biệt hoàn toàn backend và frontend. Media files được lưu trữ trực tiếp trên server với cấu trúc thư mục có tổ chức.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Layer                              │
├─────────────────────────────────────────────────────────────────┤
│   Admin Dashboard (React/Vue)  │  Public Website (Frontend)     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API Gateway Layer                           │
├─────────────────────────────────────────────────────────────────┤
│  Authentication │ Rate Limiting │ CORS │ Request Validation     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Application Layer                             │
├─────────────────────────────────────────────────────────────────┤
│  Controllers  │  Services  │  Validators  │  Middlewares        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Data Layer                                  │
├─────────────────────────────────────────────────────────────────┤
│   Models (Sequelize ORM)  │  Repositories  │  Cache (Redis)     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Storage Layer                                 │
├─────────────────────────────────────────────────────────────────┤
│   MySQL/PostgreSQL Database  │  File System (Media Storage)     │
└─────────────────────────────────────────────────────────────────┘
```

### Technology Stack

| Layer | Technology |
|-------|------------|
| Runtime | Node.js 18+ |
| Framework | Express.js |
| ORM | Sequelize |
| Database | MySQL 8.0 / PostgreSQL 14+ |
| Cache | Redis (optional) |
| Authentication | JWT (jsonwebtoken) |
| File Upload | Multer |
| Image Processing | Sharp |
| Validation | Joi / express-validator |
| Email | Nodemailer |
| API Documentation | Swagger/OpenAPI |

### Project Structure

```
src/
├── config/
│   ├── database.js
│   ├── multer.js
│   └── jwt.js
├── controllers/
│   ├── admin/
│   │   ├── authController.js
│   │   ├── mediaController.js
│   │   ├── pageController.js
│   │   ├── serviceController.js
│   │   ├── galleryController.js
│   │   ├── faqController.js
│   │   ├── newsController.js
│   │   ├── contactController.js
│   │   └── settingController.js
│   └── public/
│       ├── pageController.js
│       ├── serviceController.js
│       ├── galleryController.js
│       ├── faqController.js
│       ├── newsController.js
│       └── contactController.js
├── middlewares/
│   ├── auth.js
│   ├── rateLimiter.js
│   ├── errorHandler.js
│   └── validator.js
├── models/
│   ├── index.js
│   ├── User.js
│   ├── Media.js
│   ├── Page.js
│   ├── PageRevision.js
│   ├── Service.js
│   ├── GalleryAlbum.js
│   ├── GalleryImage.js
│   ├── FaqCategory.js
│   ├── FaqItem.js
│   ├── NewsCategory.js
│   ├── NewsArticle.js
│   ├── NewsTag.js
│   ├── ContactSubmission.js
│   └── Setting.js
├── routes/
│   ├── admin/
│   │   └── index.js
│   └── public/
│       └── index.js
├── services/
│   ├── authService.js
│   ├── mediaService.js
│   ├── emailService.js
│   └── cacheService.js
├── utils/
│   ├── helpers.js
│   ├── slugify.js
│   └── imageProcessor.js
├── validators/
│   └── schemas/
├── uploads/           # Media storage directory
│   ├── original/
│   ├── thumbnails/
│   │   ├── small/
│   │   ├── medium/
│   │   └── large/
│   └── temp/
└── app.js
```

## Components and Interfaces

### API Endpoints

#### Admin APIs (Protected - JWT Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/admin/auth/login | Admin login |
| POST | /api/admin/auth/logout | Admin logout |
| POST | /api/admin/auth/refresh | Refresh token |
| POST | /api/admin/auth/forgot-password | Request password reset |
| POST | /api/admin/auth/reset-password | Reset password |
| GET | /api/admin/users | List admin users |
| POST | /api/admin/users | Create admin user |
| PUT | /api/admin/users/:id | Update admin user |
| DELETE | /api/admin/users/:id | Delete admin user |
| GET | /api/admin/media | List media files |
| POST | /api/admin/media/upload | Upload media file |
| PUT | /api/admin/media/:id | Update media metadata |
| DELETE | /api/admin/media/:id | Delete media file |
| GET | /api/admin/pages | List pages |
| GET | /api/admin/pages/:slug | Get page content |
| PUT | /api/admin/pages/:slug | Update page content |
| GET | /api/admin/pages/:slug/revisions | Get page revisions |
| POST | /api/admin/pages/:slug/restore/:revisionId | Restore revision |
| GET | /api/admin/services | List services |
| POST | /api/admin/services | Create service |
| PUT | /api/admin/services/:id | Update service |
| DELETE | /api/admin/services/:id | Delete service |
| PUT | /api/admin/services/reorder | Reorder services |
| GET | /api/admin/gallery/albums | List albums |
| POST | /api/admin/gallery/albums | Create album |
| PUT | /api/admin/gallery/albums/:id | Update album |
| DELETE | /api/admin/gallery/albums/:id | Delete album |
| POST | /api/admin/gallery/albums/:id/images | Add images to album |
| DELETE | /api/admin/gallery/albums/:id/images/:imageId | Remove image from album |
| GET | /api/admin/faq/categories | List FAQ categories |
| POST | /api/admin/faq/categories | Create FAQ category |
| PUT | /api/admin/faq/categories/:id | Update FAQ category |
| DELETE | /api/admin/faq/categories/:id | Delete FAQ category |
| GET | /api/admin/faq/items | List FAQ items |
| POST | /api/admin/faq/items | Create FAQ item |
| PUT | /api/admin/faq/items/:id | Update FAQ item |
| DELETE | /api/admin/faq/items/:id | Delete FAQ item |
| GET | /api/admin/news/categories | List news categories |
| POST | /api/admin/news/categories | Create news category |
| PUT | /api/admin/news/categories/:id | Update news category |
| DELETE | /api/admin/news/categories/:id | Delete news category |
| GET | /api/admin/news/articles | List articles |
| POST | /api/admin/news/articles | Create article |
| PUT | /api/admin/news/articles/:id | Update article |
| DELETE | /api/admin/news/articles/:id | Delete article |
| GET | /api/admin/contacts | List contact submissions |
| PUT | /api/admin/contacts/:id/read | Mark as read |
| DELETE | /api/admin/contacts/:id | Delete submission |
| GET | /api/admin/settings | Get all settings |
| PUT | /api/admin/settings | Update settings |

#### Public APIs (No Authentication)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/pages/:slug | Get page content |
| GET | /api/services | List active services |
| GET | /api/services/:slug | Get service detail |
| GET | /api/gallery/albums | List published albums |
| GET | /api/gallery/albums/:slug | Get album with images |
| GET | /api/faq | Get FAQ grouped by category |
| GET | /api/news | List published articles |
| GET | /api/news/:slug | Get article detail |
| GET | /api/news/categories/:slug | Get articles by category |
| POST | /api/contact | Submit contact form |
| GET | /api/settings | Get public settings |

## Data Models

### Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o{ Media : uploads
    User ||--o{ NewsArticle : creates
    User ||--o{ PageRevision : creates
    
    Media ||--o{ GalleryImage : "used in"
    Media ||--o{ Service : "featured image"
    Media ||--o{ NewsArticle : "featured image"
    Media ||--o{ GalleryAlbum : "cover image"
    
    Page ||--o{ PageRevision : has
    
    GalleryAlbum ||--o{ GalleryImage : contains
    
    FaqCategory ||--o{ FaqItem : contains
    
    NewsCategory ||--o{ NewsArticle : contains
    NewsArticle }o--o{ NewsTag : has
    
    User {
        int id PK
        string email UK
        string password
        string full_name
        string avatar
        enum role
        boolean is_active
        int login_attempts
        datetime locked_until
        datetime last_login
        datetime created_at
        datetime updated_at
    }
    
    Media {
        int id PK
        string filename
        string original_name
        string mime_type
        int file_size
        string path
        string thumbnail_small
        string thumbnail_medium
        string thumbnail_large
        string alt_text
        string title
        int width
        int height
        int uploaded_by FK
        datetime created_at
        datetime updated_at
    }
    
    Page {
        int id PK
        string slug UK
        string title
        json content
        json seo_meta
        boolean is_active
        datetime created_at
        datetime updated_at
    }
    
    PageRevision {
        int id PK
        int page_id FK
        json content
        int created_by FK
        string change_note
        datetime created_at
    }
    
    Service {
        int id PK
        string title
        string slug UK
        text description
        text short_description
        string icon
        int featured_image_id FK
        int display_order
        boolean is_active
        json seo_meta
        datetime created_at
        datetime updated_at
    }
    
    GalleryAlbum {
        int id PK
        string name
        string slug UK
        text description
        int cover_image_id FK
        int display_order
        boolean is_published
        datetime created_at
        datetime updated_at
    }
    
    GalleryImage {
        int id PK
        int album_id FK
        int media_id FK
        string caption
        int display_order
        datetime created_at
    }
    
    FaqCategory {
        int id PK
        string name
        string slug UK
        int display_order
        boolean is_active
        datetime created_at
        datetime updated_at
    }
    
    FaqItem {
        int id PK
        int category_id FK
        text question
        text answer
        int display_order
        boolean is_active
        datetime created_at
        datetime updated_at
    }
    
    NewsCategory {
        int id PK
        string name
        string slug UK
        text description
        int display_order
        boolean is_active
        datetime created_at
        datetime updated_at
    }
    
    NewsArticle {
        int id PK
        string title
        string slug UK
        text excerpt
        longtext content
        int featured_image_id FK
        int category_id FK
        int author_id FK
        enum status
        datetime publish_date
        int view_count
        json seo_meta
        datetime created_at
        datetime updated_at
    }
    
    NewsTag {
        int id PK
        string name
        string slug UK
        datetime created_at
    }
    
    NewsArticleTag {
        int article_id FK
        int tag_id FK
    }
    
    ContactSubmission {
        int id PK
        string name
        string email
        string phone
        string subject
        text message
        string ip_address
        boolean is_read
        datetime read_at
        datetime created_at
    }
    
    Setting {
        int id PK
        string key UK
        text value
        string group
        string type
        datetime updated_at
    }
```

### Database Schema Details

#### Table: users
```sql
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    avatar VARCHAR(500),
    role ENUM('super_admin', 'admin', 'editor') DEFAULT 'admin',
    is_active BOOLEAN DEFAULT TRUE,
    login_attempts INT DEFAULT 0,
    locked_until DATETIME,
    last_login DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_is_active (is_active)
);
```

#### Table: media
```sql
CREATE TABLE media (
    id INT PRIMARY KEY AUTO_INCREMENT,
    filename VARCHAR(255) NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_size INT NOT NULL,
    path VARCHAR(500) NOT NULL,
    thumbnail_small VARCHAR(500),
    thumbnail_medium VARCHAR(500),
    thumbnail_large VARCHAR(500),
    alt_text VARCHAR(255),
    title VARCHAR(255),
    width INT,
    height INT,
    uploaded_by INT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_filename (filename),
    INDEX idx_mime_type (mime_type),
    INDEX idx_created_at (created_at),
    FULLTEXT INDEX idx_search (original_name, alt_text, title)
);
```

#### Table: pages
```sql
CREATE TABLE pages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    slug VARCHAR(100) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    content JSON,
    seo_meta JSON,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_slug (slug),
    INDEX idx_is_active (is_active)
);
```

#### Table: page_revisions
```sql
CREATE TABLE page_revisions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    page_id INT NOT NULL,
    content JSON NOT NULL,
    created_by INT,
    change_note VARCHAR(255),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (page_id) REFERENCES pages(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_page_id (page_id),
    INDEX idx_created_at (created_at)
);
```

#### Table: services
```sql
CREATE TABLE services (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    short_description TEXT,
    icon VARCHAR(100),
    featured_image_id INT,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    seo_meta JSON,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (featured_image_id) REFERENCES media(id) ON DELETE SET NULL,
    INDEX idx_slug (slug),
    INDEX idx_is_active (is_active),
    INDEX idx_display_order (display_order)
);
```

#### Table: gallery_albums
```sql
CREATE TABLE gallery_albums (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    cover_image_id INT,
    display_order INT DEFAULT 0,
    is_published BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (cover_image_id) REFERENCES media(id) ON DELETE SET NULL,
    INDEX idx_slug (slug),
    INDEX idx_is_published (is_published),
    INDEX idx_display_order (display_order)
);
```

#### Table: gallery_images
```sql
CREATE TABLE gallery_images (
    id INT PRIMARY KEY AUTO_INCREMENT,
    album_id INT NOT NULL,
    media_id INT NOT NULL,
    caption VARCHAR(500),
    display_order INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (album_id) REFERENCES gallery_albums(id) ON DELETE CASCADE,
    FOREIGN KEY (media_id) REFERENCES media(id) ON DELETE CASCADE,
    INDEX idx_album_id (album_id),
    INDEX idx_display_order (display_order),
    UNIQUE KEY unique_album_media (album_id, media_id)
);
```

#### Table: faq_categories
```sql
CREATE TABLE faq_categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_slug (slug),
    INDEX idx_is_active (is_active),
    INDEX idx_display_order (display_order)
);
```

#### Table: faq_items
```sql
CREATE TABLE faq_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    category_id INT NOT NULL,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES faq_categories(id) ON DELETE CASCADE,
    INDEX idx_category_id (category_id),
    INDEX idx_is_active (is_active),
    INDEX idx_display_order (display_order)
);
```

#### Table: news_categories
```sql
CREATE TABLE news_categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_slug (slug),
    INDEX idx_is_active (is_active)
);
```

#### Table: news_articles
```sql
CREATE TABLE news_articles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    excerpt TEXT,
    content LONGTEXT,
    featured_image_id INT,
    category_id INT,
    author_id INT,
    status ENUM('draft', 'published', 'scheduled') DEFAULT 'draft',
    publish_date DATETIME,
    view_count INT DEFAULT 0,
    seo_meta JSON,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (featured_image_id) REFERENCES media(id) ON DELETE SET NULL,
    FOREIGN KEY (category_id) REFERENCES news_categories(id) ON DELETE SET NULL,
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_slug (slug),
    INDEX idx_status (status),
    INDEX idx_publish_date (publish_date),
    INDEX idx_category_id (category_id),
    FULLTEXT INDEX idx_search (title, excerpt, content)
);
```

#### Table: news_tags
```sql
CREATE TABLE news_tags (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_slug (slug)
);
```

#### Table: news_article_tags
```sql
CREATE TABLE news_article_tags (
    article_id INT NOT NULL,
    tag_id INT NOT NULL,
    PRIMARY KEY (article_id, tag_id),
    FOREIGN KEY (article_id) REFERENCES news_articles(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES news_tags(id) ON DELETE CASCADE
);
```

#### Table: contact_submissions
```sql
CREATE TABLE contact_submissions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    subject VARCHAR(255),
    message TEXT NOT NULL,
    ip_address VARCHAR(45),
    is_read BOOLEAN DEFAULT FALSE,
    read_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_is_read (is_read),
    INDEX idx_created_at (created_at),
    INDEX idx_ip_address (ip_address)
);
```

#### Table: settings
```sql
CREATE TABLE settings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    setting_group VARCHAR(50) DEFAULT 'general',
    setting_type ENUM('string', 'number', 'boolean', 'json', 'image') DEFAULT 'string',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_key (setting_key),
    INDEX idx_group (setting_group)
);
```

### Default Settings Data
```sql
INSERT INTO settings (setting_key, setting_value, setting_group, setting_type) VALUES
('site_name', 'Company Name', 'general', 'string'),
('site_description', 'Company Description', 'general', 'string'),
('site_logo', NULL, 'general', 'image'),
('site_favicon', NULL, 'general', 'image'),
('contact_email', 'contact@company.com', 'contact', 'string'),
('contact_phone', '', 'contact', 'string'),
('contact_address', '', 'contact', 'string'),
('map_coordinates', '{"lat": 0, "lng": 0}', 'contact', 'json'),
('working_hours', '{"mon_fri": "8:00 - 17:00", "sat": "8:00 - 12:00", "sun": "Closed"}', 'contact', 'json'),
('social_facebook', '', 'social', 'string'),
('social_instagram', '', 'social', 'string'),
('social_youtube', '', 'social', 'string'),
('social_linkedin', '', 'social', 'string'),
('footer_copyright', '© 2024 Company Name. All rights reserved.', 'footer', 'string'),
('seo_default_title', 'Company Name', 'seo', 'string'),
('seo_default_description', '', 'seo', 'string'),
('seo_default_keywords', '', 'seo', 'string');
```

### Default Pages Data
```sql
INSERT INTO pages (slug, title, content, is_active) VALUES
('home', 'Trang chủ', '{"hero": {"title": "", "subtitle": "", "image": null}, "featured_services": [], "testimonials": [], "partners": []}', TRUE),
('about', 'Giới thiệu', '{"history": "", "mission": "", "vision": "", "values": [], "team": []}', TRUE),
('contact', 'Liên hệ', '{"intro_text": "", "map_embed": ""}', TRUE);
```

## Error Handling

### Error Response Format
```json
{
    "success": false,
    "error": {
        "code": "ERROR_CODE",
        "message": "Human readable message",
        "details": {}
    }
}
```

### Error Codes
| Code | HTTP Status | Description |
|------|-------------|-------------|
| VALIDATION_ERROR | 400 | Invalid input data |
| UNAUTHORIZED | 401 | Missing or invalid token |
| FORBIDDEN | 403 | Insufficient permissions |
| NOT_FOUND | 404 | Resource not found |
| CONFLICT | 409 | Resource already exists |
| RATE_LIMITED | 429 | Too many requests |
| INTERNAL_ERROR | 500 | Server error |
| FILE_TOO_LARGE | 413 | File exceeds size limit |
| INVALID_FILE_TYPE | 415 | Unsupported file type |
| ACCOUNT_LOCKED | 423 | Account temporarily locked |

### Success Response Format
```json
{
    "success": true,
    "data": {},
    "meta": {
        "page": 1,
        "limit": 20,
        "total": 100,
        "totalPages": 5
    }
}
```

## Testing Strategy

### Unit Tests
- Model validation tests
- Service layer business logic tests
- Utility function tests
- Authentication/Authorization tests

### Integration Tests
- API endpoint tests with database
- File upload/download tests
- Email sending tests (mock)

### Test Coverage Goals
- Minimum 70% code coverage
- 100% coverage for authentication flows
- 100% coverage for file upload validation

### Testing Tools
- Jest for test runner
- Supertest for API testing
- Factory patterns for test data generation

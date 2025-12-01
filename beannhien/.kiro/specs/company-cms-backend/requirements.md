# Requirements Document

## Introduction

Hệ thống CMS Backend cho website giới thiệu công ty, được xây dựng bằng Node.js. Hệ thống cho phép quản trị viên quản lý nội dung các trang (Trang chủ, Giới thiệu, Dịch vụ, Thư viện ảnh, FAQ, Tin tức, Liên hệ) thông qua giao diện admin. Hệ thống bao gồm Media Library để quản lý tất cả hình ảnh được lưu trữ trên server, tương tự như WordPress.

## Glossary

- **CMS_System**: Hệ thống quản lý nội dung backend
- **Admin_User**: Người dùng có quyền quản trị hệ thống
- **Media_Library**: Thư viện quản lý tất cả file media (ảnh, video) được upload lên server
- **Content_Page**: Các trang nội dung tĩnh (Trang chủ, Giới thiệu, Liên hệ)
- **Service**: Dịch vụ của công ty
- **News_Article**: Bài viết tin tức
- **FAQ_Item**: Câu hỏi thường gặp
- **Gallery_Album**: Album ảnh trong thư viện
- **Contact_Submission**: Thông tin liên hệ từ khách hàng

## Requirements

### Requirement 1: Quản lý người dùng Admin

**User Story:** As an Admin_User, I want to manage admin accounts, so that I can control access to the CMS system.

#### Acceptance Criteria

1. WHEN an Admin_User submits valid login credentials, THE CMS_System SHALL authenticate and return an access token within 2 seconds.
2. WHEN an Admin_User creates a new admin account with valid information, THE CMS_System SHALL store the account with encrypted password.
3. WHILE an Admin_User session is active, THE CMS_System SHALL validate the access token for each protected API request.
4. IF an Admin_User provides invalid credentials 5 times consecutively, THEN THE CMS_System SHALL lock the account for 15 minutes.
5. WHEN an Admin_User requests password reset, THE CMS_System SHALL send a reset link to the registered email.

### Requirement 2: Quản lý Media Library

**User Story:** As an Admin_User, I want to upload and manage images in a centralized media library, so that I can reuse images across different pages and content.

#### Acceptance Criteria

1. WHEN an Admin_User uploads an image file (JPEG, PNG, GIF, WebP), THE Media_Library SHALL store the file on the server and create a database record with metadata.
2. WHEN an Admin_User uploads an image, THE Media_Library SHALL generate thumbnail versions (small: 150px, medium: 300px, large: 1024px).
3. WHEN an Admin_User searches for images by filename or alt text, THE Media_Library SHALL return matching results within 1 second.
4. WHEN an Admin_User deletes an image, THE Media_Library SHALL remove the file from server and update all content references.
5. WHILE uploading, THE Media_Library SHALL validate file size (maximum 10MB) and file type before processing.
6. WHEN an Admin_User views the media library, THE CMS_System SHALL display images with pagination (20 items per page).

### Requirement 3: Quản lý trang nội dung tĩnh

**User Story:** As an Admin_User, I want to manage static page content (Homepage, About, Contact), so that I can update company information easily.

#### Acceptance Criteria

1. WHEN an Admin_User updates Homepage content, THE CMS_System SHALL save hero section, featured services, and testimonials data.
2. WHEN an Admin_User updates About page content, THE CMS_System SHALL save company history, mission, vision, and team members data.
3. WHEN an Admin_User updates Contact page content, THE CMS_System SHALL save address, phone, email, map coordinates, and working hours.
4. WHEN an Admin_User saves page content, THE CMS_System SHALL create a revision history record.
5. WHEN an Admin_User requests a previous version, THE CMS_System SHALL restore content from revision history.

### Requirement 4: Quản lý Dịch vụ

**User Story:** As an Admin_User, I want to manage company services, so that visitors can view all services offered.

#### Acceptance Criteria

1. WHEN an Admin_User creates a new service, THE CMS_System SHALL store title, description, icon, featured image, and display order.
2. WHEN an Admin_User updates service status, THE CMS_System SHALL toggle visibility on the public website.
3. WHEN an Admin_User reorders services, THE CMS_System SHALL update display order for all affected services.
4. WHEN a visitor requests services list, THE CMS_System SHALL return only active services sorted by display order.
5. WHEN an Admin_User assigns images to a service, THE CMS_System SHALL link images from Media_Library.

### Requirement 5: Quản lý Thư viện ảnh (Gallery)

**User Story:** As an Admin_User, I want to organize images into albums, so that visitors can browse company photos by category.

#### Acceptance Criteria

1. WHEN an Admin_User creates a new album, THE CMS_System SHALL store album name, description, cover image, and display order.
2. WHEN an Admin_User adds images to an album, THE CMS_System SHALL link images from Media_Library with caption and order.
3. WHEN an Admin_User sets album visibility, THE CMS_System SHALL control public access to the album.
4. WHEN a visitor requests gallery albums, THE CMS_System SHALL return only published albums with cover images.
5. WHEN a visitor requests album details, THE CMS_System SHALL return all images in the album sorted by display order.

### Requirement 6: Quản lý FAQ

**User Story:** As an Admin_User, I want to manage frequently asked questions, so that visitors can find answers quickly.

#### Acceptance Criteria

1. WHEN an Admin_User creates a new FAQ item, THE CMS_System SHALL store question, answer, category, and display order.
2. WHEN an Admin_User creates a new FAQ category, THE CMS_System SHALL store category name and display order.
3. WHEN an Admin_User updates FAQ item status, THE CMS_System SHALL toggle visibility on the public website.
4. WHEN a visitor requests FAQ list, THE CMS_System SHALL return active FAQ items grouped by category.
5. WHEN an Admin_User reorders FAQ items, THE CMS_System SHALL update display order within the category.

### Requirement 7: Quản lý Tin tức

**User Story:** As an Admin_User, I want to publish and manage news articles, so that visitors can stay updated with company news.

#### Acceptance Criteria

1. WHEN an Admin_User creates a news article, THE CMS_System SHALL store title, slug, content, excerpt, featured image, category, tags, and publish date.
2. WHEN an Admin_User sets article status to published, THE CMS_System SHALL make the article visible on the public website.
3. WHEN an Admin_User schedules an article for future publication, THE CMS_System SHALL automatically publish at the scheduled time.
4. WHEN a visitor requests news list, THE CMS_System SHALL return published articles with pagination sorted by publish date descending.
5. WHEN a visitor searches news by keyword, THE CMS_System SHALL return matching articles from title and content.
6. WHEN an Admin_User assigns a category to an article, THE CMS_System SHALL link the article to the news category.

### Requirement 8: Quản lý Liên hệ

**User Story:** As an Admin_User, I want to receive and manage contact form submissions, so that I can respond to customer inquiries.

#### Acceptance Criteria

1. WHEN a visitor submits a contact form, THE CMS_System SHALL store name, email, phone, subject, and message with timestamp.
2. WHEN a new contact submission is received, THE CMS_System SHALL send email notification to configured admin email.
3. WHEN an Admin_User views contact submissions, THE CMS_System SHALL display submissions with read/unread status.
4. WHEN an Admin_User marks a submission as read, THE CMS_System SHALL update the submission status.
5. WHEN an Admin_User deletes a submission, THE CMS_System SHALL remove the record from the database.
6. IF a visitor submits more than 5 contact forms within 1 hour from the same IP, THEN THE CMS_System SHALL reject the submission with rate limit error.

### Requirement 9: Cấu hình hệ thống

**User Story:** As an Admin_User, I want to configure global website settings, so that I can customize the website appearance and behavior.

#### Acceptance Criteria

1. WHEN an Admin_User updates site settings, THE CMS_System SHALL store site name, logo, favicon, and SEO metadata.
2. WHEN an Admin_User updates social media links, THE CMS_System SHALL store URLs for Facebook, Instagram, YouTube, LinkedIn.
3. WHEN an Admin_User updates footer content, THE CMS_System SHALL store copyright text and additional links.
4. WHEN the public API requests site settings, THE CMS_System SHALL return cached settings within 100ms.
5. WHEN an Admin_User updates settings, THE CMS_System SHALL invalidate the settings cache immediately.

### Requirement 10: API Public cho Frontend

**User Story:** As a Frontend Developer, I want to access public APIs, so that I can display content on the website.

#### Acceptance Criteria

1. WHEN a client requests public API endpoints, THE CMS_System SHALL return JSON responses without authentication.
2. WHEN a client requests page content, THE CMS_System SHALL return only published and active content.
3. WHEN a client requests list endpoints, THE CMS_System SHALL support pagination with page and limit parameters.
4. WHEN a client requests content, THE CMS_System SHALL include full image URLs from Media_Library.
5. IF a requested resource does not exist, THEN THE CMS_System SHALL return 404 status with error message.

# Implementation Plan

- [x] 1. Khởi tạo project và cấu hình cơ bản






  - [x] 1.1 Khởi tạo Node.js project với Express.js

    - Tạo package.json với các dependencies cần thiết
    - Cấu hình ESLint và Prettier
    - Tạo cấu trúc thư mục theo design document
    - _Requirements: 10.1_
  - [x] 1.2 Cấu hình database connection với Sequelize


    - Tạo file config/database.js với connection settings
    - Tạo file .env.example với các biến môi trường
    - Thiết lập connection pool và error handling
    - _Requirements: 10.1_


  - [x] 1.3 Cấu hình Express middleware cơ bản





    - Setup CORS, body-parser, helmet
    - Tạo error handler middleware
    - Tạo response formatter utility
    - _Requirements: 10.1, 10.5_

- [x] 2. Implement Models và Database Schema




  - [x] 2.1 Tạo User model


    - Định nghĩa schema với email, password, role, login_attempts, locked_until
    - Implement password hashing với bcrypt
    - Thêm instance methods cho password verification
    - _Requirements: 1.1, 1.2, 1.4_

  - [x] 2.2 Tạo Media model

    - Định nghĩa schema với filename, path, thumbnails, metadata
    - Thêm associations với User (uploaded_by)
    - Implement virtual fields cho full URLs
    - _Requirements: 2.1, 2.2, 2.5_
  - [x] 2.3 Tạo Page và PageRevision models


    - Định nghĩa Page schema với slug, title, content (JSON)
    - Định nghĩa PageRevision schema với content history
    - Thiết lập associations giữa Page và PageRevision
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_
  - [x] 2.4 Tạo Service model


    - Định nghĩa schema với title, slug, description, display_order
    - Thêm association với Media (featured_image)
    - _Requirements: 4.1, 4.2, 4.3, 4.5_

  - [x] 2.5 Tạo GalleryAlbum và GalleryImage models

    - Định nghĩa GalleryAlbum schema với name, slug, cover_image
    - Định nghĩa GalleryImage schema với album_id, media_id, caption
    - Thiết lập associations
    - _Requirements: 5.1, 5.2, 5.3_

  - [x] 2.6 Tạo FaqCategory và FaqItem models

    - Định nghĩa FaqCategory schema với name, slug, display_order
    - Định nghĩa FaqItem schema với question, answer, category_id
    - Thiết lập associations
    - _Requirements: 6.1, 6.2, 6.3_

  - [x] 2.7 Tạo NewsCategory, NewsArticle và NewsTag models

    - Định nghĩa NewsCategory schema
    - Định nghĩa NewsArticle schema với status, publish_date, seo_meta
    - Định nghĩa NewsTag schema và many-to-many relationship
    - _Requirements: 7.1, 7.2, 7.3, 7.6_
  - [x] 2.8 Tạo ContactSubmission model


    - Định nghĩa schema với name, email, phone, message, ip_address
    - Thêm is_read và read_at fields
    - _Requirements: 8.1, 8.3, 8.4_

  - [x] 2.9 Tạo Setting model

    - Định nghĩa schema với key, value, group, type
    - Implement getter/setter cho different value types
    - _Requirements: 9.1, 9.2, 9.3_

  - [x] 2.10 Tạo database seeder cho initial data

    - Seed default admin user
    - Seed default pages (home, about, contact)
    - Seed default settings
    - _Requirements: 3.1, 3.2, 3.3, 9.1, 9.2, 9.3_

- [x] 3. Implement Authentication System




  - [x] 3.1 Tạo JWT configuration và utilities


    - Cấu hình JWT secret và expiration
    - Tạo functions generateToken, verifyToken, refreshToken
    - _Requirements: 1.1, 1.3_
  - [x] 3.2 Implement auth middleware


    - Tạo middleware xác thực JWT token
    - Implement role-based access control
    - _Requirements: 1.3_

  - [x] 3.3 Implement AuthController và AuthService

    - Login endpoint với account lock sau 5 lần fail
    - Logout endpoint
    - Refresh token endpoint
    - Forgot password và reset password endpoints
    - _Requirements: 1.1, 1.4, 1.5_
  - [ ]* 3.4 Viết unit tests cho authentication
    - Test login success/failure scenarios
    - Test account locking mechanism
    - Test token refresh flow
    - _Requirements: 1.1, 1.3, 1.4_

- [x] 4. Implement Media Library





  - [x] 4.1 Cấu hình Multer cho file upload


    - Setup storage destination và filename generation
    - Cấu hình file filter cho allowed types (JPEG, PNG, GIF, WebP)
    - Set file size limit (10MB)
    - _Requirements: 2.1, 2.5_
  - [x] 4.2 Implement image processing với Sharp


    - Tạo thumbnail generation service (small: 150px, medium: 300px, large: 1024px)
    - Extract image metadata (width, height)
    - _Requirements: 2.2_

  - [x] 4.3 Implement MediaController và MediaService

    - Upload endpoint với thumbnail generation
    - List media với pagination và search
    - Update media metadata (alt_text, title)
    - Delete media với file cleanup
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.6_
  - [ ]* 4.4 Viết unit tests cho media upload
    - Test file type validation
    - Test file size validation
    - Test thumbnail generation
    - _Requirements: 2.1, 2.2, 2.5_

- [x] 5. Implement Page Management





  - [x] 5.1 Implement PageController và PageService cho Admin


    - Get page by slug endpoint
    - Update page content endpoint với revision creation
    - Get page revisions endpoint
    - Restore revision endpoint
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_
  - [x] 5.2 Implement Public Page API


    - Get page content by slug (public)
    - _Requirements: 10.2_

- [x] 6. Implement Service Management





  - [x] 6.1 Implement ServiceController và ServiceService cho Admin


    - CRUD endpoints cho services
    - Reorder services endpoint
    - Toggle service status endpoint
    - _Requirements: 4.1, 4.2, 4.3_
  - [x] 6.2 Implement Public Service API


    - List active services sorted by display_order
    - Get service detail by slug
    - _Requirements: 4.4, 10.2, 10.3_

- [x] 7. Implement Gallery Management






  - [x] 7.1 Implement GalleryController và GalleryService cho Admin

    - CRUD endpoints cho albums
    - Add/remove images to album endpoints
    - Reorder images trong album
    - _Requirements: 5.1, 5.2, 5.3_
  - [x] 7.2 Implement Public Gallery API


    - List published albums với cover images
    - Get album detail với all images
    - _Requirements: 5.4, 5.5, 10.2_

- [x] 8. Implement FAQ Management






  - [x] 8.1 Implement FaqController và FaqService cho Admin

    - CRUD endpoints cho FAQ categories
    - CRUD endpoints cho FAQ items
    - Reorder FAQ items endpoint
    - _Requirements: 6.1, 6.2, 6.3, 6.5_
  - [x] 8.2 Implement Public FAQ API


    - Get FAQ list grouped by category
    - _Requirements: 6.4, 10.2_

- [x] 9. Implement News Management






  - [x] 9.1 Implement NewsController và NewsService cho Admin

    - CRUD endpoints cho news categories
    - CRUD endpoints cho news articles
    - Manage tags cho articles
    - Schedule article publication
    - _Requirements: 7.1, 7.2, 7.3, 7.6_


  - [x] 9.2 Implement scheduled publishing job

    - Tạo cron job để publish scheduled articles

    - _Requirements: 7.3_
  - [x] 9.3 Implement Public News API

    - List published articles với pagination
    - Get article detail by slug
    - Get articles by category
    - Search articles by keyword
    - _Requirements: 7.4, 7.5, 10.2, 10.3_

- [x] 10. Implement Contact Management





  - [x] 10.1 Implement ContactController và ContactService cho Admin


    - List contact submissions với read/unread filter
    - Mark submission as read endpoint
    - Delete submission endpoint
    - _Requirements: 8.3, 8.4, 8.5_
  - [x] 10.2 Implement Public Contact API với rate limiting


    - Submit contact form endpoint
    - Rate limiting: max 5 submissions per hour per IP
    - _Requirements: 8.1, 8.6_

  - [x] 10.3 Implement email notification service

    - Cấu hình Nodemailer
    - Send notification email khi có contact mới
    - _Requirements: 8.2_

- [x] 11. Implement Settings Management






  - [x] 11.1 Implement SettingController và SettingService

    - Get all settings endpoint (admin)
    - Update settings endpoint (admin)
    - Get public settings endpoint
    - _Requirements: 9.1, 9.2, 9.3, 9.4_

  - [x] 11.2 Implement settings caching

    - Cache settings với invalidation on update
    - _Requirements: 9.4, 9.5_

- [x] 12. Implement User Management (Admin)






  - [x] 12.1 Implement UserController và UserService

    - List admin users endpoint
    - Create admin user endpoint
    - Update admin user endpoint
    - Delete admin user endpoint
    - _Requirements: 1.2_

- [x] 13. Finalize và Documentation






  - [x] 13.1 Tạo API documentation với Swagger

    - Document tất cả endpoints
    - Thêm request/response examples
    - _Requirements: 10.1, 10.4_
  - [x] 13.2 Tạo database migration scripts


    - Tạo migration files cho tất cả tables
    - Tạo rollback scripts
    - _Requirements: All_
  - [ ]* 13.3 Viết integration tests cho main flows
    - Test authentication flow
    - Test media upload flow
    - Test CRUD operations
    - _Requirements: All_

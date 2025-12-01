const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Company CMS Backend API',
      version: '1.0.0',
      description: 'RESTful API cho hệ thống CMS quản lý website giới thiệu công ty',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: process.env.API_URL || 'http://localhost:3000',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        // Common response schemas
        SuccessResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: { type: 'object' },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: {
              type: 'object',
              properties: {
                code: { type: 'string' },
                message: { type: 'string' },
                details: { type: 'object' },
              },
            },
          },
        },
        PaginationMeta: {
          type: 'object',
          properties: {
            page: { type: 'integer', example: 1 },
            limit: { type: 'integer', example: 20 },
            total: { type: 'integer', example: 100 },
            totalPages: { type: 'integer', example: 5 },
          },
        },

        // User schemas
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            email: { type: 'string', format: 'email', example: 'admin@company.com' },
            full_name: { type: 'string', example: 'Admin User' },
            avatar: { type: 'string', nullable: true },
            role: { type: 'string', enum: ['super_admin', 'admin', 'editor'] },
            is_active: { type: 'boolean', example: true },
            last_login: { type: 'string', format: 'date-time', nullable: true },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        CreateUser: {
          type: 'object',
          required: ['email', 'password', 'full_name'],
          properties: {
            email: { type: 'string', format: 'email', example: 'newuser@company.com' },
            password: { type: 'string', minLength: 8, example: 'Password123!' },
            full_name: { type: 'string', example: 'New User' },
            role: { type: 'string', enum: ['super_admin', 'admin', 'editor'], default: 'admin' },
            is_active: { type: 'boolean', default: true },
          },
        },
        UpdateUser: {
          type: 'object',
          properties: {
            email: { type: 'string', format: 'email' },
            full_name: { type: 'string' },
            role: { type: 'string', enum: ['super_admin', 'admin', 'editor'] },
            is_active: { type: 'boolean' },
          },
        },

        // Auth schemas
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'admin@company.com' },
            password: { type: 'string', example: 'password123' },
          },
        },
        LoginResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: {
              type: 'object',
              properties: {
                user: { $ref: '#/components/schemas/User' },
                accessToken: { type: 'string' },
                refreshToken: { type: 'string' },
              },
            },
          },
        },
        RefreshTokenRequest: {
          type: 'object',
          required: ['refreshToken'],
          properties: {
            refreshToken: { type: 'string' },
          },
        },

        // Media schemas
        Media: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            filename: { type: 'string', example: 'image-1234567890.jpg' },
            original_name: { type: 'string', example: 'my-photo.jpg' },
            mime_type: { type: 'string', example: 'image/jpeg' },
            file_size: { type: 'integer', example: 1024000 },
            path: { type: 'string', example: '/uploads/original/image-1234567890.jpg' },
            thumbnail_small: { type: 'string', nullable: true },
            thumbnail_medium: { type: 'string', nullable: true },
            thumbnail_large: { type: 'string', nullable: true },
            alt_text: { type: 'string', nullable: true },
            title: { type: 'string', nullable: true },
            width: { type: 'integer', nullable: true },
            height: { type: 'integer', nullable: true },
            uploaded_by: { type: 'integer', nullable: true },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        UpdateMedia: {
          type: 'object',
          properties: {
            alt_text: { type: 'string', maxLength: 255 },
            title: { type: 'string', maxLength: 255 },
          },
        },

        // Page schemas
        Page: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            slug: { type: 'string', example: 'home' },
            title: { type: 'string', example: 'Trang chủ' },
            content: { type: 'object' },
            seo_meta: { type: 'object', nullable: true },
            is_active: { type: 'boolean', example: true },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        UpdatePage: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            content: { type: 'object' },
            seo_meta: { type: 'object' },
            change_note: { type: 'string', description: 'Note for revision history' },
          },
        },
        PageRevision: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            page_id: { type: 'integer' },
            content: { type: 'object' },
            change_note: { type: 'string', nullable: true },
            created_by: { type: 'integer', nullable: true },
            created_at: { type: 'string', format: 'date-time' },
          },
        },

        // Service schemas
        Service: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            title: { type: 'string', example: 'Web Development' },
            slug: { type: 'string', example: 'web-development' },
            description: { type: 'string', nullable: true },
            short_description: { type: 'string', nullable: true },
            icon: { type: 'string', nullable: true },
            featured_image_id: { type: 'integer', nullable: true },
            display_order: { type: 'integer', example: 0 },
            is_active: { type: 'boolean', example: true },
            seo_meta: { type: 'object', nullable: true },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        CreateService: {
          type: 'object',
          required: ['title'],
          properties: {
            title: { type: 'string', example: 'Web Development' },
            slug: { type: 'string', description: 'Auto-generated from title if not provided' },
            description: { type: 'string' },
            short_description: { type: 'string' },
            icon: { type: 'string' },
            featured_image_id: { type: 'integer' },
            display_order: { type: 'integer', default: 0 },
            is_active: { type: 'boolean', default: true },
            seo_meta: { type: 'object' },
          },
        },
        ReorderServices: {
          type: 'object',
          required: ['orders'],
          properties: {
            orders: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'integer' },
                  display_order: { type: 'integer' },
                },
              },
            },
          },
        },

        // Gallery schemas
        GalleryAlbum: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Company Events' },
            slug: { type: 'string', example: 'company-events' },
            description: { type: 'string', nullable: true },
            cover_image_id: { type: 'integer', nullable: true },
            display_order: { type: 'integer', example: 0 },
            is_published: { type: 'boolean', example: true },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        CreateAlbum: {
          type: 'object',
          required: ['name'],
          properties: {
            name: { type: 'string', example: 'Company Events' },
            slug: { type: 'string' },
            description: { type: 'string' },
            cover_image_id: { type: 'integer' },
            display_order: { type: 'integer', default: 0 },
            is_published: { type: 'boolean', default: false },
          },
        },
        GalleryImage: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            album_id: { type: 'integer' },
            media_id: { type: 'integer' },
            caption: { type: 'string', nullable: true },
            display_order: { type: 'integer' },
            created_at: { type: 'string', format: 'date-time' },
          },
        },
        AddImagesToAlbum: {
          type: 'object',
          required: ['images'],
          properties: {
            images: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  media_id: { type: 'integer' },
                  caption: { type: 'string' },
                },
              },
            },
          },
        },

        // FAQ schemas
        FaqCategory: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'General Questions' },
            slug: { type: 'string', example: 'general-questions' },
            display_order: { type: 'integer', example: 0 },
            is_active: { type: 'boolean', example: true },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        CreateFaqCategory: {
          type: 'object',
          required: ['name'],
          properties: {
            name: { type: 'string', example: 'General Questions' },
            slug: { type: 'string' },
            display_order: { type: 'integer', default: 0 },
            is_active: { type: 'boolean', default: true },
          },
        },
        FaqItem: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            category_id: { type: 'integer', example: 1 },
            question: { type: 'string', example: 'What is your service?' },
            answer: { type: 'string', example: 'We provide web development services.' },
            display_order: { type: 'integer', example: 0 },
            is_active: { type: 'boolean', example: true },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        CreateFaqItem: {
          type: 'object',
          required: ['category_id', 'question', 'answer'],
          properties: {
            category_id: { type: 'integer' },
            question: { type: 'string' },
            answer: { type: 'string' },
            display_order: { type: 'integer', default: 0 },
            is_active: { type: 'boolean', default: true },
          },
        },

        // News schemas
        NewsCategory: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Company News' },
            slug: { type: 'string', example: 'company-news' },
            description: { type: 'string', nullable: true },
            display_order: { type: 'integer', example: 0 },
            is_active: { type: 'boolean', example: true },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        CreateNewsCategory: {
          type: 'object',
          required: ['name'],
          properties: {
            name: { type: 'string', example: 'Company News' },
            slug: { type: 'string' },
            description: { type: 'string' },
            display_order: { type: 'integer', default: 0 },
            is_active: { type: 'boolean', default: true },
          },
        },
        NewsArticle: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            title: { type: 'string', example: 'New Product Launch' },
            slug: { type: 'string', example: 'new-product-launch' },
            excerpt: { type: 'string', nullable: true },
            content: { type: 'string' },
            featured_image_id: { type: 'integer', nullable: true },
            category_id: { type: 'integer', nullable: true },
            author_id: { type: 'integer', nullable: true },
            status: { type: 'string', enum: ['draft', 'published', 'scheduled'] },
            publish_date: { type: 'string', format: 'date-time', nullable: true },
            view_count: { type: 'integer', example: 0 },
            seo_meta: { type: 'object', nullable: true },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        CreateNewsArticle: {
          type: 'object',
          required: ['title', 'content'],
          properties: {
            title: { type: 'string', example: 'New Product Launch' },
            slug: { type: 'string' },
            excerpt: { type: 'string' },
            content: { type: 'string' },
            featured_image_id: { type: 'integer' },
            category_id: { type: 'integer' },
            status: { type: 'string', enum: ['draft', 'published', 'scheduled'], default: 'draft' },
            publish_date: { type: 'string', format: 'date-time' },
            tags: { type: 'array', items: { type: 'string' } },
            seo_meta: { type: 'object' },
          },
        },
        NewsTag: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            name: { type: 'string' },
            slug: { type: 'string' },
            created_at: { type: 'string', format: 'date-time' },
          },
        },

        // Contact schemas
        ContactSubmission: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'John Doe' },
            email: { type: 'string', format: 'email', example: 'john@example.com' },
            phone: { type: 'string', nullable: true, example: '0123456789' },
            subject: { type: 'string', nullable: true },
            message: { type: 'string' },
            ip_address: { type: 'string', nullable: true },
            is_read: { type: 'boolean', example: false },
            read_at: { type: 'string', format: 'date-time', nullable: true },
            created_at: { type: 'string', format: 'date-time' },
          },
        },
        SubmitContact: {
          type: 'object',
          required: ['name', 'email', 'message'],
          properties: {
            name: { type: 'string', example: 'John Doe' },
            email: { type: 'string', format: 'email', example: 'john@example.com' },
            phone: { type: 'string', example: '0123456789' },
            subject: { type: 'string', example: 'Inquiry' },
            message: { type: 'string', example: 'I would like to know more about your services.' },
          },
        },

        // Setting schemas
        Setting: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            setting_key: { type: 'string', example: 'site_name' },
            setting_value: { type: 'string', example: 'Company Name' },
            setting_group: { type: 'string', example: 'general' },
            setting_type: { type: 'string', enum: ['string', 'number', 'boolean', 'json', 'image'] },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        UpdateSettings: {
          type: 'object',
          properties: {
            settings: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  key: { type: 'string' },
                  value: { type: 'string' },
                },
              },
            },
          },
        },
      },
    },
    tags: [
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Users', description: 'User management (Admin only)' },
      { name: 'Media', description: 'Media library management' },
      { name: 'Pages', description: 'Static page management' },
      { name: 'Services', description: 'Service management' },
      { name: 'Gallery', description: 'Gallery album and image management' },
      { name: 'FAQ', description: 'FAQ category and item management' },
      { name: 'News', description: 'News article and category management' },
      { name: 'Contacts', description: 'Contact submission management' },
      { name: 'Settings', description: 'System settings management' },
      { name: 'Public', description: 'Public API endpoints (no auth required)' },
    ],
  },
  apis: ['./src/docs/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;

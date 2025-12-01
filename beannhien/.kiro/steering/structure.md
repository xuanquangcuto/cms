# Project Structure

```
src/
├── app.js              # Application entry point
├── config/             # Configuration files
│   ├── database.js     # DB connection
│   ├── sequelize.js    # Sequelize CLI config
│   ├── jwt.js          # JWT settings
│   ├── multer.js       # File upload config
│   └── swagger.js      # API docs config
├── controllers/        # Request handlers
│   ├── admin/          # Admin API controllers
│   └── public/         # Public API controllers
├── database/
│   ├── migrations/     # Sequelize migrations
│   └── seeders/        # Sequelize seeders
├── docs/               # Swagger documentation definitions
├── middlewares/        # Express middlewares
│   ├── auth.js         # JWT authentication
│   ├── errorHandler.js # Global error handling
│   ├── rateLimiter.js  # Rate limiting
│   └── validator.js    # Validation middleware
├── models/             # Sequelize models
├── routes/             # Route definitions
│   ├── admin/          # Admin routes (protected)
│   └── public/         # Public routes
├── services/           # Business logic layer
├── utils/              # Utility functions
│   ├── responseFormatter.js  # Standardized responses
│   ├── imageProcessor.js     # Image manipulation
│   ├── slugify.js            # URL slug generation
│   └── helpers.js            # General helpers
└── validators/
    └── schemas/        # Validation schemas per resource

uploads/                # File upload directory
├── original/           # Original uploaded files
├── thumbnails/         # Generated thumbnails
└── temp/               # Temporary files
```

## Architecture Pattern
Layered architecture: Routes → Controllers → Services → Models

- **Routes**: Define endpoints, apply middleware, call controllers
- **Controllers**: Handle HTTP request/response, delegate to services
- **Services**: Business logic, database operations via models
- **Models**: Sequelize model definitions with hooks and methods

## Conventions
- Controllers return responses via `successResponse()` / `errorResponse()` from `utils/responseFormatter.js`
- Errors created via `createError.*` helpers from `middlewares/errorHandler.js`
- Validation schemas in `validators/schemas/` using express-validator
- Database columns use `snake_case`, JS variables use `camelCase`
- Models export factory functions: `module.exports = (sequelize) => { ... }`

# Project Structure

## Monorepo Layout
```
/
├── beannhien/          # Backend API (Node.js/Express)
└── feannhien/          # Frontend (Next.js)
```

## Backend Structure (beannhien/)

### Architecture Pattern
Follows MVC-like layered architecture with clear separation of concerns:

```
src/
├── app.js                    # Application entry point
├── config/                   # Configuration files
│   ├── database.js           # Database connection
│   ├── jwt.js                # JWT configuration
│   ├── multer.js             # File upload config
│   ├── sequelize.js          # Sequelize CLI config
│   └── swagger.js            # API documentation config
├── controllers/              # Request handlers
│   ├── admin/                # Admin-only endpoints
│   └── public/               # Public endpoints
├── database/
│   ├── migrations/           # Database migrations
│   └── seeders/              # Database seeders
├── docs/                     # Swagger documentation schemas
├── middlewares/              # Express middlewares
│   ├── auth.js               # Authentication middleware
│   ├── errorHandler.js       # Error handling
│   ├── rateLimiter.js        # Rate limiting
│   └── validator.js          # Request validation
├── models/                   # Sequelize models
│   └── index.js              # Model associations
├── routes/                   # Route definitions
│   ├── admin/                # Admin routes
│   └── public/               # Public routes
├── services/                 # Business logic layer
├── utils/                    # Helper functions
│   ├── helpers.js
│   ├── imageProcessor.js
│   ├── responseFormatter.js
│   └── slugify.js
└── validators/
    └── schemas/              # Validation schemas
```

### Key Conventions
- Controllers handle HTTP requests/responses only
- Business logic resides in service layer
- Models define database schema and associations
- Validators use express-validator schemas
- Routes are split into admin (authenticated) and public
- Uploads stored in `/uploads` directory (served statically)

## Frontend Structure (feannhien/)

### Architecture Pattern
Next.js App Router with component-based architecture:

```
src/
├── app/                      # Next.js App Router
│   ├── (admin)/              # Admin route group (layout wrapper)
│   ├── [slug]/               # Dynamic page routes
│   ├── admin/                # Admin dashboard routes
│   ├── login/                # Login page
│   ├── globals.css           # Global styles
│   ├── layout.js             # Root layout
│   ├── page.js               # Home page
│   └── providers.js          # Context providers wrapper
├── components/
│   ├── admin/                # Admin dashboard components
│   ├── public/               # Public website components
│   └── ui/                   # Reusable UI components
├── contexts/
│   └── AuthContext.js        # Authentication context
├── lib/
│   ├── api.js                # Client-side API calls
│   └── server-api.js         # Server-side API calls
└── middleware.js             # Next.js middleware (auth)
```

### Key Conventions
- Use App Router (not Pages Router)
- Server Components by default, Client Components when needed
- Route groups for shared layouts: `(admin)/`
- API calls abstracted in `lib/api.js` and `lib/server-api.js`
- Authentication handled via middleware and AuthContext
- Tailwind for styling (utility-first approach)
- SWR for client-side data fetching with caching

## Configuration Files

### Backend
- `.env` - Environment variables (not committed)
- `.env.example` - Environment template
- `.sequelizerc` - Sequelize CLI paths
- `.eslintrc.json` - ESLint rules
- `.prettierrc` - Prettier formatting rules

### Frontend
- `.env.local` - Environment variables (not committed)
- `next.config.mjs` - Next.js configuration
- `eslint.config.mjs` - ESLint configuration
- `postcss.config.mjs` - PostCSS/Tailwind config
- `jsconfig.json` - JavaScript path aliases

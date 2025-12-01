# Tech Stack

## Runtime & Framework
- Node.js with Express.js
- CommonJS modules (`require`/`module.exports`)

## Database
- MySQL via Sequelize ORM
- Migrations and seeders via sequelize-cli

## Authentication
- JWT (jsonwebtoken) with bcryptjs for password hashing
- Role-based access control (super_admin, admin, editor)

## Key Dependencies
- `express-validator` - Request validation
- `multer` - File uploads
- `sharp` - Image processing/thumbnails
- `nodemailer` - Email sending
- `node-cron` - Scheduled tasks
- `swagger-jsdoc` + `swagger-ui-express` - API documentation
- `helmet` - Security headers
- `cors` - Cross-origin resource sharing
- `express-rate-limit` - Rate limiting

## Dev Tools
- ESLint + Prettier (integrated)
- Nodemon for development

## Common Commands
```bash
# Development
npm run dev          # Start with nodemon

# Production
npm start            # Start server

# Database
npm run db:migrate   # Run migrations
npm run db:seed      # Run seeders
npm run db:reset     # Reset DB (undo all, migrate, seed)

# Code Quality
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint issues
npm run format       # Format with Prettier
```

## Environment
Configuration via `.env` file - see `.env.example` for required variables.

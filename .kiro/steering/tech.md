# Technology Stack

## Backend (beannhien/)

### Core Technologies
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL with Sequelize ORM
- **Authentication**: JWT (jsonwebtoken) with bcryptjs for password hashing
- **File Upload**: Multer with Sharp for image processing
- **API Documentation**: Swagger (swagger-jsdoc, swagger-ui-express)

### Key Libraries
- `cors` - Cross-origin resource sharing
- `helmet` - Security headers
- `express-rate-limit` - Rate limiting
- `express-validator` - Request validation
- `nodemailer` - Email sending
- `node-cron` - Scheduled tasks
- `slugify` - URL-friendly slugs
- `dotenv` - Environment configuration

### Code Quality
- **Linter**: ESLint with Prettier integration
- **Formatter**: Prettier (single quotes, 2 spaces, 100 char width, semicolons)

### Common Commands
```bash
# Development
npm run dev              # Start with nodemon (auto-reload)
npm start                # Production start

# Code Quality
npm run lint             # Check linting issues
npm run lint:fix         # Auto-fix linting issues
npm run format           # Format code with Prettier

# Database
npm run db:migrate       # Run migrations
npm run db:seed          # Seed database
npm run db:reset         # Reset and reseed database
```

## Frontend (feannhien/)

### Core Technologies
- **Framework**: Next.js 16 (App Router)
- **React**: React 19
- **Styling**: Tailwind CSS 4
- **HTTP Client**: Axios with SWR for data fetching
- **Authentication**: jose for JWT handling, js-cookie for cookie management

### Key Libraries
- `@dnd-kit/*` - Drag and drop functionality
- `react-quill-new` - Rich text editor
- `lucide-react` & `react-icons` - Icon libraries
- `react-hot-toast` - Toast notifications
- `date-fns` - Date formatting

### Code Quality
- **Linter**: ESLint with Next.js config
- **Compiler**: React Compiler (babel-plugin-react-compiler)

### Common Commands
```bash
# Development
npm run dev              # Start dev server on port 3001
npm run build            # Production build
npm start                # Start production server on port 3001
npm run lint             # Run ESLint
```

## Development Ports
- Backend API: Port 3000 (default)
- Frontend: Port 3001

# Product Overview

Company CMS Backend - A content management system API for company websites.

## Purpose
RESTful API backend for managing corporate website content including pages, news, services, galleries, FAQs, and contact submissions.

## Key Features
- User authentication with JWT (role-based: super_admin, admin, editor)
- Content management: pages, news articles, services, FAQs, gallery albums
- Media library with image processing (thumbnails via Sharp)
- Contact form submissions with email notifications
- Site settings management with optional Redis caching
- Scheduled tasks (e.g., publishing scheduled content)

## API Structure
- `/api/admin/*` - Protected admin endpoints (requires authentication)
- `/api/*` - Public endpoints for website consumption
- `/api-docs` - Swagger documentation UI

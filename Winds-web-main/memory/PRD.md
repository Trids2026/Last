# WINDS NGO Website - Product Requirements Document

## Original Problem Statement
Build a full-stack NGO website for WINDS (Winifred and Sophie Empowerment Initiatives). A modern, responsive platform with theme colors Blue, Red, Yellow. Features include multi-step application forms, admin dashboard with Google Auth, blog/impact stories, and contact integration.

## User Personas
1. **Applicants**: Nigerian youth aged 18-35 seeking skills training
2. **Administrators**: WINDS staff managing applications and content
3. **Visitors**: Potential partners, sponsors, and general public

## Core Requirements
- Homepage with hero, impact stats, programs overview, testimonials
- About Us page with vision, mission, objectives
- Programs page with 5-phase timeline
- Training Areas (Tech Skills, Vocational, Entrepreneurship)
- Multi-step application form with age validation (18-35)
- Admin dashboard with Google OAuth authentication
- Application management (view, filter, approve/reject, CSV export)
- Blog/Impact stories page
- Contact form with SendGrid email integration
- WhatsApp integration (07311038572)
- Contact email: windsempowerment@gmail.com

## Technical Stack
- **Frontend**: React, Tailwind CSS, Framer Motion, Shadcn UI
- **Backend**: FastAPI, Python
- **Database**: MongoDB
- **Auth**: Emergent Google OAuth
- **Email**: SendGrid (configured, needs API key)

## What's Been Implemented (March 2026)
✅ Full homepage with animated hero, stats, programs, testimonials, CTA
✅ White header with navigation and blue Apply Now button
✅ Blue, Red, Yellow theme throughout
✅ About Us page with vision, mission, objectives
✅ Programs page with 5-phase visual timeline
✅ Training Areas page with all skill categories
✅ Multi-step application form with validation
✅ Contact page with form and WhatsApp integration
✅ Blog/Impact page with default stories
✅ Admin login page with Google OAuth
✅ Admin dashboard with stats, application management
✅ CSV export functionality
✅ Application approval/rejection with email notifications
✅ Backend API with all endpoints
✅ MongoDB integration

## P0 - Critical (Completed)
- [x] Homepage
- [x] Application form
- [x] Admin authentication
- [x] Application management

## P1 - Important (Pending)
- [ ] SendGrid API key configuration for live emails
- [ ] Real blog content from admin
- [ ] SEO meta tags optimization

## P2 - Nice to Have
- [ ] Newsletter subscription emails
- [ ] Analytics dashboard charts
- [ ] AI chatbot for FAQs
- [ ] Role-based access (Admin/Staff)

## Next Tasks
1. Add SendGrid API key for live email notifications
2. Create actual blog content
3. Add SEO meta tags
4. Test full Google OAuth flow in production

# SERENA OS

**SERENA OS** is an enterprise-grade digital governance Content Management System (CMS) and public transparency portal. It allows organizations and student councils to seamlessly manage announcements, projects, financial records, meeting minutes, organizational structures, and public documents while offering an outward-facing portal for public consumption.

## Features
- **Public Portal:** Beautifully designed, modern frontend for users to view announcements, project statuses, and download official documents.
- **Admin CMS Dashboard:** A secure administrative backend for managing content securely.
- **Role-Based Access Control:** Differentiates between `super_admin`, `admin`, and `editor`.
- **Row Level Security (RLS):** Airtight database security powered by Supabase.
- **Full Audit Trail:** All administrative actions are recorded immutably.
- **Soft Deletes:** Content is moved to a Recycle Bin rather than permanently deleted.
- **Rich Text Editing:** Integrated Tiptap editor for rich content creation.

## Technology Stack
- **Framework:** Next.js 16.2.6 (App Router)
- **UI Library:** React 19.2.4
- **Database / Auth / Storage:** Supabase (PostgreSQL)
- **Styling:** Tailwind CSS + shadcn/ui

## Installation
1. Clone the repository.
2. Install dependencies: `npm install`
3. Create a `.env.local` file (see below).
4. Run the development server: `npm run dev`

## Environment Variables
Use `.env.example` as a template for your `.env.local` file.
```text
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

## Database Setup
Ensure you run the SQL migrations located in the `/docs` or `/sql` directory within your Supabase project's SQL Editor to set up the necessary schemas and seeded roles.

## Deployment
The application is intended to pass a production build. Execute `npm run build` before deployment to verify the current state.
Deploy using **Vercel** and ensure all environment variables are correctly mapped.

## License
MIT License. See `LICENSE` file for more details.

## Contributors
*Developed as a comprehensive university capstone project.*

# Image Creative Generator

A Next.js application for generating Amazon-compliant product image creatives using AI. Upload a product image and generate 5 different creative variations optimized for Amazon listings.

## Features

- 🎨 **AI-Powered Image Generation**: Generate 5 unique creative variations from a single product image
- ⚡ **Real-time Progress Tracking**: Beautiful, user-friendly progress indicators during generation
- 🎯 **Customizable Prompts**: Manage and customize generation prompts through an intuitive UI
- 📦 **Supabase Integration**: Secure storage and real-time updates
- 🚀 **Next.js 16**: Built with the latest Next.js App Router
- 🎨 **Tailwind CSS + shadcn/ui**: Modern, beautiful UI components
- 🔄 **Real-time Updates**: Live status updates as images are generated

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Database & Storage**: Supabase (PostgreSQL + Storage)
- **AI**: OpenRouter API with Google Gemini 2.5 Flash Image
- **Fonts**: Geist (Sans & Mono)
- **Type Safety**: TypeScript

## Prerequisites

- Node.js 18+ and npm
- A Supabase account and project
- An OpenRouter API key

## Getting Started

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd listing-images-generator
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
OPENROUTER_API_KEY=your_openrouter_api_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Get these values from:
- **Supabase**: [Dashboard](https://supabase.com/dashboard/project/_/settings/api)
- **OpenRouter**: [OpenRouter Dashboard](https://openrouter.ai/keys)

### 4. Set Up Database

Run the migration to create the prompts table:

1. Go to your Supabase Dashboard
2. Navigate to **SQL Editor**
3. Run the contents of `supabase/migrations/001_create_prompts_table.sql`

Alternatively, if you're using Supabase CLI:

```bash
supabase db push
```

This will:
- Create the `prompts` table
- Set up Row Level Security (RLS) policies
- Insert 5 default prompts

### 5. Set Up Storage Bucket

In your Supabase Dashboard:

1. Go to **Storage**
2. Create a bucket named `image-uploads`
3. Set it to **Public** if you want direct image access
4. Configure CORS if needed for your domain

### 6. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
.
├── app/
│   ├── api/
│   │   ├── generate/        # Image generation API route
│   │   ├── prompts/         # Prompts management API
│   │   └── upload/          # Image upload API
│   ├── components/
│   │   ├── prompt-dialog.tsx    # Prompt editing dialog
│   │   └── topbar.tsx           # Top navigation with prompts menu
│   ├── page.tsx             # Main page
│   ├── layout.tsx           # Root layout
│   └── globals.css          # Global styles
├── components/
│   ├── ai-elements/         # AI SDK UI components
│   │   └── elements/
│   │       └── chain-of-thought-progress.tsx
│   └── ui/                  # shadcn/ui components
├── lib/
│   ├── supabase/            # Supabase client utilities
│   ├── openrouter.ts        # OpenRouter API integration
│   └── utils.ts             # Utility functions
├── supabase/
│   └── migrations/          # Database migrations
└── README.md
```

## Usage

### Generating Images

1. **Upload an Image**: Click "Upload" and select a product image (JPEG, PNG, or WebP)
2. **Generate**: Click "Generate Creatives" on the uploaded image
3. **Watch Progress**: See real-time progress as each variation is generated
4. **Download**: Once complete, view and download your generated images

### Managing Prompts

1. Click the **Settings icon** (⚙️) in the top-right corner
2. Select a prompt to edit (Prompt 1-5)
3. Modify the title, description, or prompt text
4. Save your changes

The prompts are stored in Supabase and immediately available for new generations.

## Features Details

### Progress Tracking

The app uses a beautiful progress component that shows:
- Overall progress bar (X/5 variations)
- Individual step status (pending, processing, completed, error)
- Enticing progress messages
- Image previews when available

### Prompt Management

- All 5 prompts are stored in Supabase
- Editable through the UI without code changes
- Changes take effect immediately for new generations
- Each prompt generates a different style of creative

### Default Prompts

1. **White Background Product Shot**: Clean, professional product image
2. **Lifestyle Setting**: Product in realistic use case
3. **Creative Vibrant Background**: Eye-catching creative design
4. **Studio Premium Lighting**: Premium studio lighting effects
5. **Sales-Optimized Design**: Conversion-optimized design

## API Routes

### POST `/api/generate`

Generate images for a product.

**Request:**
```json
{
  "id": "image-creative-id"
}
```

**Response:**
```json
{
  "success": true,
  "record": { ... },
  "progressSteps": [ ... ]
}
```

### POST `/api/upload`

Upload a product image.

**Request:** FormData with `file` field

**Response:**
```json
{
  "id": "uuid",
  "original_image_url": "https://...",
  "status": "pending"
}
```

### GET `/api/prompts`

Get all active prompts.

### PUT `/api/prompts`

Update a prompt.

## Database Schema

### `prompts` Table

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| prompt_number | INTEGER | 1-5, unique |
| title | TEXT | Prompt title |
| prompt | TEXT | The generation prompt |
| description | TEXT | Optional description |
| is_active | BOOLEAN | Whether prompt is active |
| created_at | TIMESTAMP | Creation timestamp |
| updated_at | TIMESTAMP | Last update timestamp |

### `image_creatives` Table

Stores uploaded images and generated variations.

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | Yes |
| `OPENROUTER_API_KEY` | OpenRouter API key | Yes |
| `NEXT_PUBLIC_APP_URL` | Application URL | Yes |

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Add all environment variables
4. Deploy

### Environment Variables in Production

Make sure to set all environment variables in your deployment platform's dashboard.

## Troubleshooting

### Images Not Generating

- Check that `OPENROUTER_API_KEY` is set correctly
- Verify the OpenRouter API is accessible
- Check browser console for errors

### Database Errors

- Ensure the migration has been run
- Check RLS policies are set correctly
- Verify Supabase credentials

### Upload Errors

- Check that the `image-uploads` bucket exists in Supabase
- Verify bucket permissions
- Check file size limits (default: 50MB)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - feel free to use this project for your own purposes.

## Support

For issues and questions, please open an issue on GitHub.

## Acknowledgments

- Built with [Next.js](https://nextjs.org)
- UI components from [shadcn/ui](https://ui.shadcn.com)
- Database by [Supabase](https://supabase.com)
- AI by [OpenRouter](https://openrouter.ai)

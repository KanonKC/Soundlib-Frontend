# SoundLib Frontend Setup

## Environment Configuration

Create a `.env` file in the root directory with:

```
VITE_BACKEND_API_URL=http://localhost:3000
```

## Features Implemented

✅ **Complete Sound Library Website** based on your specification:

### 🎨 **Design & UI**
- Modern dark theme with purple-to-pink gradient (#8400ff to #ff00ae)
- Minimalistic and modern graphic style
- Responsive design with Tailwind CSS
- Shadcn UI components for consistent styling

### 📱 **Pages & Features**
- **Sound Library Page** (`/`) - Main page showing all sounds
  - Grid layout with sound cards
  - Search functionality (title, author, tags)
  - Play sound functionality
  - Edit and delete sounds
  - Empty state with call-to-action

- **Upload Sound Page** (`/upload`) - Upload new sounds
  - File upload with audio file validation
  - Form fields: title, author, description, tags
  - Tag management (add/remove tags)
  - Base64 encoding for file upload

### 🔧 **Technical Implementation**
- **React + Vite** frontend
- **TypeScript** for type safety
- **React Router** for navigation
- **Axios** for API communication
- **Functional approach** (no classes)
- **Clean architecture** with separated concerns:
  - `views/` - Page components
  - `components/` - Reusable components
  - `services/` - API communication
  - `types/` - TypeScript interfaces

### 🎵 **Sound Management**
- Upload sounds with metadata
- Play sounds directly in browser
- Search and filter sounds
- Delete sounds with confirmation
- Responsive card layout

### 🎨 **Custom Styling**
- Dark theme with custom gradients
- Purple-to-pink color scheme
- Glassmorphism effects
- Smooth transitions and hover effects
- Custom utility classes

## Usage

1. Install dependencies: `npm install`
2. Create `.env` file with backend URL
3. Start development server: `npm run dev`
4. Ensure backend is running on the configured URL

The website is now ready to use with your sound library backend!

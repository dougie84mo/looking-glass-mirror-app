# Smart Mirror Fleet Management - Web App

Mobile-first web application for managing Smart Mirror device fleets.

## Tech Stack

- **React 18** with TypeScript
- **Vite** - Lightning-fast build tool
- **Material-UI** - Mobile-responsive UI components
- **Apollo Client** - GraphQL client
- **Zustand** - State management
- **React Router** - Navigation
- **React Hook Form + Zod** - Forms and validation

## Quick Start

```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Start development server
npm run dev
```

The app will open at **http://localhost:3000**

## Features

✅ Mobile-first responsive design (works on phone, tablet, desktop)  
✅ Works in any modern browser  
✅ Same features as native mobile app  
✅ QR code scanning via webcam  
✅ Real-time device monitoring  
✅ Role-based access control  
✅ Can be converted to PWA (installable on mobile)  

## Project Structure

```
web/
├── src/
│   ├── pages/          # Page components (routes)
│   ├── components/     # Reusable components
│   ├── stores/         # Zustand state stores
│   ├── graphql/        # Apollo Client + queries
│   ├── utils/          # Utilities
│   └── types/          # TypeScript types
├── public/             # Static assets
└── index.html          # HTML template
```

## Development

```bash
# Run dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Mobile Testing

Open in browser and use DevTools mobile view:
1. Open Chrome DevTools (F12)
2. Click "Toggle Device Toolbar" (Ctrl+Shift+M)
3. Select a mobile device (iPhone 12 Pro, etc.)

Or test on your actual phone:
1. Find your computer's local IP (ipconfig on Windows)
2. Update `vite.config.ts` to use your IP
3. Access from phone: `http://YOUR_IP:3000`

## Converting to PWA

To make this installable on mobile devices, we can add a service worker and manifest.json. Let me know if you want to enable PWA features!

# NEXMEX Legacy SPA

This is the legacy React Single Page Application for the NEXMEX Asset Management System.

## 🎯 Overview

The legacy SPA provides a traditional React-based interface for asset management operations. This version predates the modern Next.js implementation and is maintained for backward compatibility and reference.

## 🛠️ Tech Stack

- **React** 18.2.0 (Class-based and functional components)
- **React Router** 6.20.0 (Client-side routing)
- **Axios** 1.6.0 (HTTP client)
- **React Scripts** 5.0.1 (Build tooling)

## 📁 Project Structure

```
legacy-spa/
├── public/
│   ├── index.html              # HTML template
│   ├── manifest.json           # PWA manifest
│   └── favicon.ico             # App icon
│
├── src/
│   ├── pages/                  # Page components
│   │   ├── Dashboard.js        # Dashboard page
│   │   ├── Assets.js           # Assets management
│   │   ├── Maintenance.js      # Maintenance tracking
│   │   └── Reports.js          # Reports & analytics
│   │
│   ├── components/             # Reusable UI components
│   │   ├── Button.js           # Button component
│   │   ├── Button.css
│   │   ├── Card.js             # Card component
│   │   ├── Card.css
│   │   ├── Input.js            # Input component
│   │   ├── Input.css
│   │   ├── Modal.js            # Modal component
│   │   └── Modal.css
│   │
│   ├── services/               # API services
│   │   ├── api.js              # Axios instance
│   │   ├── assetService.js     # Asset API calls
│   │   └── authService.js      # Authentication API
│   │
│   ├── hooks/                  # Custom React hooks
│   │   ├── useAssets.js        # Assets data hook
│   │   └── useAuth.js          # Authentication hook
│   │
│   ├── context/                # React Context
│   │   └── AuthContext.js      # Auth context provider
│   │
│   ├── utils/                  # Utility functions
│   │   ├── formatters.js       # Date, number formatters
│   │   └── validators.js       # Form validation
│   │
│   ├── constants/              # App constants
│   │   └── index.js            # Constants & enums
│   │
│   ├── assets/                 # Static assets
│   │   ├── images/             # Image files
│   │   └── icons/              # Icon files
│   │
│   ├── tests/                  # Test files
│   │   └── App.test.js         # App component tests
│   │
│   ├── App.js                  # Main app component
│   ├── App.css                 # Global styles
│   ├── index.js                # Entry point
│   └── index.css               # Base styles
│
├── .env.example                # Environment template
├── .gitignore                  # Git ignore rules
├── package.json                # Dependencies
└── README.md                   # This file
```

## 🚀 Getting Started

### Prerequisites

- Node.js 14+ 
- npm 6+

### Installation

```bash
# Navigate to legacy-spa directory
cd legacy-spa

# Install dependencies
npm install
```

### Development

```bash
# Start development server
npm start

# Runs on http://localhost:3000
```

### Build for Production

```bash
# Create production build
npm run build

# Build output in ./build directory
```

### Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm test -- --watch
```

## 📄 Available Pages

### 1. Dashboard
- Overview of asset statistics
- Recent activity feed
- Quick stats cards
- **Route:** `/`

### 2. Assets
- Complete asset directory
- Asset listing with filters
- Add/Edit/View asset functionality
- **Route:** `/assets`

### 3. Maintenance
- Maintenance task management
- Priority tracking
- Task scheduling
- **Route:** `/maintenance`

### 4. Reports
- Report generation
- Analytics dashboard
- Custom report builder
- **Route:** `/reports`

## 🎨 Features

### ✅ Implemented
- Client-side routing
- Responsive design
- Navigation menu
- Data tables
- Status badges
- Action buttons
- Stats cards

### 🔄 Legacy Patterns
- Traditional React components
- CSS stylesheets (no CSS-in-JS)
- React Router v6
- Axios for API calls
- Manual state management

## 🔗 API Integration

The legacy SPA connects to the backend API:

```javascript
// Example API configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// Axios instance
import axios from 'axios';
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});
```

## 📝 Environment Variables

Create a `.env` file in the legacy-spa directory:

```env
REACT_APP_API_URL=http://localhost:8000
REACT_APP_ENV=development
```

## 🔄 Migration Notes

### Differences from Modern Frontend

| Feature | Legacy SPA | Modern Frontend |
|---------|-----------|-----------------|
| Framework | React 18 | Next.js 15 + React 19 |
| Routing | React Router | Next.js App Router |
| Styling | CSS Files | TailwindCSS |
| State | React State | Zustand + React Query |
| Build | Create React App | Next.js + Turbopack |
| Rendering | Client-side only | SSR + SSG + CSR |

### Why Keep Legacy?

1. **Reference Implementation** - Shows evolution of the codebase
2. **Backward Compatibility** - Supports older integrations
3. **Learning Resource** - Demonstrates migration patterns
4. **Fallback Option** - Emergency fallback if modern version has issues

## 🐛 Known Issues

- No server-side rendering
- Limited SEO capabilities
- Larger bundle size than modern version
- No automatic code splitting
- Manual optimization required

## 🚀 Deployment

### Build

```bash
npm run build
```

### Deploy to Static Hosting

The `build` folder can be deployed to:
- Netlify
- Vercel
- GitHub Pages
- Any static file hosting

### Example: Deploy to Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
cd build
netlify deploy --prod
```

## 📚 Documentation

- [React Documentation](https://react.dev/)
- [React Router](https://reactrouter.com/)
- [Create React App](https://create-react-app.dev/)

## 🤝 Contributing

This is a legacy codebase maintained for reference. New features should be implemented in the modern Next.js frontend.

For bug fixes:
1. Create a branch: `git checkout -b fix/legacy-spa-issue`
2. Make changes
3. Test thoroughly
4. Submit PR with "LEGACY" prefix

## 📄 License

MIT License - See main repository LICENSE file

## 🔗 Related

- **Modern Frontend:** `/frontend` (Next.js 15)
- **Backend API:** `/backend` (FastAPI)
- **Documentation:** `/docs`

---

**⚠️ Note:** This is a legacy application maintained for compatibility. For new development, use the modern Next.js frontend at `/frontend`.

**Last Updated:** January 2024

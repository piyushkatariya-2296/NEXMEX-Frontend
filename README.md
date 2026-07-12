# NEXMEX Frontend 🚀

A modern, enterprise-grade Asset Flow Management System built with Next.js 15, React 19, and TypeScript. This frontend application provides a comprehensive interface for managing organizational assets, maintenance, bookings, and analytics.

![Next.js](https://img.shields.io/badge/Next.js-15.1.0-black)
![React](https://img.shields.io/badge/React-19.0.0-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4.1-38bdf8)
![License](https://img.shields.io/badge/license-MIT-green)

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Key Components](#key-components)
- [Deployment](#deployment)
- [Contributing](#contributing)

## 🎯 Overview

NEXMEX Frontend is a sophisticated web application designed to streamline asset management operations for enterprises. It offers real-time monitoring, intelligent booking systems, maintenance tracking, and comprehensive reporting capabilities with an intuitive, responsive user interface.

## ✨ Features

### 🏢 Asset Management
- **Asset Directory**: Browse, search, and filter assets with advanced filters
- **Asset Profiles**: Detailed asset information with tabbed interface
- **Asset Audits**: Complete audit trail with history tracking
- **Real-time Updates**: Live asset status and availability

### 📊 Dashboard & Analytics
- **Interactive Dashboard**: Real-time metrics and KPI visualization
- **Reports Dashboard**: Generate and view comprehensive reports
- **Data Visualization**: Beautiful charts powered by Recharts
- **Quick Actions**: Fast access to common operations

### 🛠️ Maintenance & Operations
- **Kanban Board**: Visual maintenance task management
- **Task Scheduling**: Plan and track maintenance activities
- **Status Tracking**: Monitor maintenance progress in real-time
- **Notifications**: Stay updated with maintenance alerts

### 📅 Booking & Allocation
- **Resource Booking**: Reserve assets with calendar interface
- **Enterprise Calendar**: Manage bookings across organization
- **Allocation Transfers**: Handle asset transfers between departments
- **Availability Tracking**: Real-time resource availability

### 🔍 Search & Discovery
- **Global Search**: Search across all assets and resources
- **Advanced Filters**: Multi-criteria filtering and sorting
- **Quick Navigation**: Instant access to any asset or feature

### 🏗️ Organization Setup
- **Multi-tenant Support**: Manage multiple organizations
- **Role-based Access**: Granular permission control
- **Settings Management**: Customize system behavior

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| **Framework** | Next.js 15.1.0 (App Router) |
| **UI Library** | React 19.0.0 |
| **Language** | TypeScript 5.x |
| **Styling** | TailwindCSS 3.4.1 |
| **State Management** | Zustand 5.0.14 |
| **Data Fetching** | TanStack React Query 5.101.2 |
| **HTTP Client** | Axios 1.18.1 |
| **Animations** | Framer Motion 12.42.2 |
| **Icons** | Lucide React 1.24.0 |
| **Charts** | Recharts 3.9.2 |
| **Build Tool** | Turbopack (Next.js) |
| **Linting** | ESLint 9 |

## 📁 Project Structure

```
frontend/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── layout.tsx               # Root layout
│   │   ├── page.tsx                 # Home page
│   │   ├── globals.css              # Global styles
│   │   └── favicon.ico              # App icon
│   │
│   ├── components/                   # React Components
│   │   ├── DashboardOverview.tsx    # Main dashboard with metrics
│   │   ├── AssetDirectory.tsx       # Asset browsing interface
│   │   ├── AssetProfileTabs.tsx     # Detailed asset view
│   │   ├── AssetAudits.tsx          # Audit trail component
│   │   ├── MaintenanceKanban.tsx    # Maintenance task board
│   │   ├── ResourceBooking.tsx      # Booking management
│   │   ├── EnterpriseCalendar.tsx   # Calendar interface
│   │   ├── AllocationTransfers.tsx  # Asset transfer system
│   │   ├── ReportsDashboard.tsx     # Reports generation
│   │   ├── GlobalSearch.tsx         # Universal search
│   │   ├── OrganizationSetup.tsx    # Org configuration
│   │   ├── QuickActionPanel.tsx     # Quick access actions
│   │   ├── NotificationCenter.tsx   # Notification system
│   │   ├── Navbar.tsx               # Top navigation
│   │   ├── Sidebar.tsx              # Side navigation
│   │   └── Providers.tsx            # Context providers
│   │
│   └── lib/                          # Utilities & Config
│       ├── api.ts                   # API client setup
│       ├── utils.ts                 # Helper functions
│       └── store.ts                 # Zustand stores
│
├── public/                           # Static Assets
│   ├── next.svg
│   ├── vercel.svg
│   └── *.svg                        # Other icons
│
├── .next/                            # Build output (gitignored)
├── node_modules/                     # Dependencies (gitignored)
│
├── package.json                      # Project dependencies
├── package-lock.json                 # Lock file
├── tsconfig.json                     # TypeScript config
├── next.config.ts                    # Next.js config
├── tailwind.config.ts                # Tailwind config
├── postcss.config.mjs                # PostCSS config
├── eslint.config.mjs                 # ESLint config
├── next-env.d.ts                     # Next.js types
├── .gitignore                        # Git ignore rules
└── README.md                         # This file
```

## 🚀 Getting Started

### Prerequisites

- **Node.js**: 20.x or higher
- **npm**: 10.x or higher (comes with Node.js)
- **Backend API**: Running instance of NEXMEX backend (optional for demo)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/piyushkatariya-2296/NEXMEX-Frontend.git
   cd NEXMEX-Frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   # Create .env.local file
   cp .env.example .env.local
   
   # Edit .env.local with your values
   ```

4. **Run development server**
   ```bash
   npm run dev
   ```

5. **Open in browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔐 Environment Variables

Create a `.env.local` file in the root directory:

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:8000

# Optional: Analytics
NEXT_PUBLIC_GA_ID=your-ga-id

# Optional: Feature Flags
NEXT_PUBLIC_ENABLE_ANALYTICS=true
```

## 📜 Available Scripts

```bash
# Development
npm run dev          # Start dev server with Turbopack
npm run dev:debug    # Start with debugging enabled

# Production
npm run build        # Build for production
npm run start        # Start production server

# Code Quality
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint issues
npm run type-check   # Run TypeScript compiler check

# Testing
npm run test         # Run tests (if configured)
npm run test:watch   # Run tests in watch mode
```

## 🧩 Key Components

### DashboardOverview
Main dashboard displaying key metrics, charts, and statistics. Features real-time data updates and interactive visualizations.

### AssetDirectory
Comprehensive asset browsing interface with:
- Search and filtering
- Grid/List view toggle
- Sorting options
- Pagination

### AssetProfileTabs
Detailed asset information organized in tabs:
- General Information
- Maintenance History
- Audit Logs
- Booking History

### MaintenanceKanban
Kanban-style board for maintenance management:
- Drag-and-drop tasks
- Status columns (Pending, In Progress, Completed)
- Task assignments and priorities

### EnterpriseCalendar
Interactive calendar for booking management:
- Month/Week/Day views
- Event creation and editing
- Conflict detection
- Resource availability

### GlobalSearch
Universal search component:
- Search across all entities
- Real-time suggestions
- Keyboard shortcuts
- Recent searches

## 🌐 Deployment

### Vercel (Recommended)

1. **Push to GitHub**
   ```bash
   git push origin main
   ```

2. **Deploy to Vercel**
   - Visit [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Configure environment variables
   - Deploy!

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/piyushkatariya-2296/NEXMEX-Frontend)

### Docker

Build and run with Docker:

```bash
# Build image
docker build -t nexmex-frontend .

# Run container
docker run -p 3000:3000 -e NEXT_PUBLIC_API_URL=http://your-api nexmex-frontend
```

### Manual Deployment

```bash
# Build the application
npm run build

# Start production server
npm start
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Code Style

- Use TypeScript for all new files
- Follow the existing code structure
- Write meaningful component and variable names
- Add comments for complex logic
- Run `npm run lint` before committing

## 📸 Screenshots

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Asset Directory
![Assets](docs/screenshots/assets.png)

### Maintenance Kanban
![Maintenance](docs/screenshots/maintenance.png)

## 🐛 Known Issues

- [ ] Calendar drag-and-drop on mobile needs improvement
- [ ] Search performance optimization for large datasets
- [ ] Dark mode theme switching transition

## 🗺️ Roadmap

- [ ] Mobile app (React Native)
- [ ] Offline support with PWA
- [ ] Advanced analytics dashboard
- [ ] Export to PDF/Excel
- [ ] Multi-language support
- [ ] Dark mode
- [ ] Accessibility improvements (WCAG 2.1)

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Piyush Katariya**
- GitHub: [@piyushkatariya-2296](https://github.com/piyushkatariya-2296)
- Project Link: [https://github.com/piyushkatariya-2296/NEXMEX-Frontend](https://github.com/piyushkatariya-2296/NEXMEX-Frontend)

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Vercel for hosting and deployment platform
- TailwindCSS for the utility-first CSS framework
- All open-source contributors

---

**Built with ❤️ using Next.js and React**

For backend repository, visit: [NEXMEX Backend](https://github.com/piyushkatariya-2296/NEXMEX-Backend)

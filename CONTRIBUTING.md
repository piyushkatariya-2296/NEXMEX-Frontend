# Contributing to NEXMEX Frontend

Thank you for considering contributing to NEXMEX Frontend! This document provides guidelines and instructions for contributing.

## 📋 Code of Conduct

Please be respectful and constructive in all interactions.

## 🚀 Getting Started

1. **Fork the repository**
2. **Clone your fork**
   ```bash
   git clone https://github.com/YOUR_USERNAME/NEXMEX-Frontend.git
   ```
3. **Create a branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

## 💻 Development Workflow

### 1. Set Up Development Environment

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

### 2. Make Changes

- Write clean, readable code
- Follow existing code style and patterns
- Use TypeScript for type safety
- Add comments for complex logic

### 3. Test Your Changes

```bash
# Run linter
npm run lint

# Type check
npm run type-check

# Build test
npm run build
```

### 4. Commit Your Changes

Use clear, descriptive commit messages:

```bash
git commit -m "feat: add user profile component"
git commit -m "fix: resolve calendar rendering issue"
git commit -m "docs: update README with deployment steps"
```

**Commit Message Format:**
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, etc.)
- `refactor:` - Code refactoring
- `test:` - Adding or updating tests
- `chore:` - Maintenance tasks

### 5. Push and Create Pull Request

```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub.

## 📝 Pull Request Guidelines

### PR Title Format
- Use clear, descriptive titles
- Start with type: `feat:`, `fix:`, `docs:`, etc.
- Example: `feat: add dark mode toggle`

### PR Description Should Include:
- **What**: Brief description of changes
- **Why**: Reason for the changes
- **How**: Implementation approach (if complex)
- **Testing**: How you tested the changes
- **Screenshots**: For UI changes (before/after)

### Example PR Description:

```markdown
## What
Added dark mode toggle feature to the application

## Why
Users requested ability to switch between light and dark themes

## How
- Created ThemeProvider context
- Added toggle button in navbar
- Updated color palette in tailwind.config
- Persisted preference in localStorage

## Testing
- Tested toggle functionality
- Verified colors in both modes
- Checked localStorage persistence
- Tested on Chrome, Firefox, Safari

## Screenshots
[Add before/after screenshots]
```

## 🎨 Code Style Guidelines

### TypeScript
```typescript
// ✅ Good
interface UserProps {
  name: string;
  email: string;
}

const UserCard: React.FC<UserProps> = ({ name, email }) => {
  return <div>{name}</div>;
};

// ❌ Avoid
const UserCard = (props: any) => {
  return <div>{props.name}</div>;
};
```

### Component Structure
```typescript
// 1. Imports
import React from 'react';
import { Button } from '@/components/ui/button';

// 2. Types/Interfaces
interface ComponentProps {
  title: string;
}

// 3. Component
export const Component: React.FC<ComponentProps> = ({ title }) => {
  // 4. State and hooks
  const [state, setState] = React.useState('');
  
  // 5. Effects
  React.useEffect(() => {
    // ...
  }, []);
  
  // 6. Handlers
  const handleClick = () => {
    // ...
  };
  
  // 7. Render
  return (
    <div>
      {title}
    </div>
  );
};
```

### Naming Conventions
- **Components**: PascalCase (`UserProfile.tsx`)
- **Utilities**: camelCase (`formatDate.ts`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_ITEMS`)
- **CSS Classes**: kebab-case (`user-profile-card`)

## 📁 File Organization

```
src/
├── app/              # Pages (Next.js App Router)
├── components/       # Reusable components
│   ├── ui/          # Base UI components
│   ├── features/    # Feature-specific components
│   └── layout/      # Layout components
├── lib/             # Utilities and helpers
├── hooks/           # Custom React hooks
├── types/           # TypeScript types
└── constants/       # App constants
```

## 🧪 Testing

Currently, the project doesn't have tests set up. Contributing test infrastructure would be highly appreciated!

## 🐛 Reporting Bugs

### Before Submitting
- Check existing issues
- Verify it's reproducible
- Check if it's already fixed in `main`

### Bug Report Should Include:
- Clear title
- Steps to reproduce
- Expected behavior
- Actual behavior
- Screenshots/videos
- Environment (browser, OS, Node version)

## 💡 Suggesting Features

### Feature Request Should Include:
- Clear description
- Use case/motivation
- Proposed solution
- Alternative solutions considered
- Additional context

## ❓ Questions?

Feel free to:
- Open a discussion on GitHub
- Comment on related issues
- Reach out to maintainers

## 🙏 Thank You!

Your contributions make NEXMEX better for everyone!

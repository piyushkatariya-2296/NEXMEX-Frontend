# 🚀 Deployment Guide for NEXMEX Frontend

This guide covers deploying your NEXMEX Frontend to various platforms.

## 📦 Prerequisites

- Git repository initialized ✅
- All code committed ✅
- GitHub account ready
- Node.js 20+ installed

---

## 🐙 Step 1: Push to GitHub

### Option A: Using GitHub Website (Recommended)

1. **Go to GitHub and create a new repository:**
   - Visit: https://github.com/new
   - Repository name: `NEXMEX-Frontend`
   - Description: `Modern Asset Flow Management System - Frontend (Next.js 15 + React 19 + TypeScript)`
   - Visibility: Public or Private
   - **DO NOT** initialize with README (we already have one)
   - Click "Create repository"

2. **Push your code:**
   ```bash
   # In your terminal, run these commands:
   cd "c:\Users\PIYUSH\OneDrive\Scans\Odoo vietual\NEXMEX\frontend"
   
   # Add remote
   git remote add origin https://github.com/piyushkatariya-2296/NEXMEX-Frontend.git
   
   # Push code
   git branch -M main
   git push -u origin main
   ```

3. **Enter credentials when prompted**
   - Use your GitHub username
   - Use a Personal Access Token (not password)
   - Get token from: https://github.com/settings/tokens

### Option B: Using GitHub CLI

```bash
# Install GitHub CLI first from: https://cli.github.com/
gh auth login
gh repo create NEXMEX-Frontend --public --source=. --remote=origin --push
```

---

## ☁️ Step 2: Deploy to Vercel (Easiest & Free)

### Why Vercel?
- Built by Next.js creators
- Zero configuration
- Free tier included
- Automatic HTTPS
- Global CDN
- CI/CD built-in

### Deployment Steps:

1. **Visit Vercel:**
   - Go to https://vercel.com/signup
   - Sign up with GitHub

2. **Import Project:**
   - Click "Add New" → "Project"
   - Select your `NEXMEX-Frontend` repository
   - Vercel auto-detects Next.js

3. **Configure:**
   - **Framework Preset:** Next.js (auto-detected)
   - **Root Directory:** `./` (default)
   - **Build Command:** `npm run build` (auto-detected)
   - **Output Directory:** `.next` (auto-detected)

4. **Environment Variables:**
   Add these in Vercel dashboard:
   ```
   NEXT_PUBLIC_API_URL=https://your-backend-api.com
   ```

5. **Deploy:**
   - Click "Deploy"
   - Wait 2-3 minutes
   - Your app will be live at: `https://nexmex-frontend.vercel.app`

6. **Custom Domain (Optional):**
   - Go to Project Settings → Domains
   - Add your custom domain
   - Follow DNS configuration steps

### Quick Deploy Button:
Click this button to deploy directly:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/piyushkatariya-2296/NEXMEX-Frontend)

---

## 🌐 Step 3: Deploy to Netlify (Alternative)

### Deployment Steps:

1. **Visit Netlify:**
   - Go to https://www.netlify.com/
   - Sign up with GitHub

2. **Import Project:**
   - Click "Add new site" → "Import an existing project"
   - Connect to GitHub
   - Select `NEXMEX-Frontend`

3. **Configure:**
   - **Build command:** `npm run build`
   - **Publish directory:** `.next`
   - **Framework:** Next.js

4. **Environment Variables:**
   ```
   NEXT_PUBLIC_API_URL=https://your-backend-api.com
   ```

5. **Deploy:**
   - Click "Deploy site"
   - Live at: `https://nexmex-frontend.netlify.app`

---

## 🐳 Step 4: Docker Deployment

### Create Dockerfile:

Already included in project, but here's the content:

```dockerfile
FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package*.json ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED 1

RUN npm run build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]
```

### Build and Run:

```bash
# Build image
docker build -t nexmex-frontend .

# Run container
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_API_URL=http://localhost:8000 \
  nexmex-frontend
```

### Push to Docker Hub:

```bash
# Tag image
docker tag nexmex-frontend piyushkatariya2296/nexmex-frontend:latest

# Login
docker login

# Push
docker push piyushkatariya2296/nexmex-frontend:latest
```

---

## 📱 Step 5: Deploy to GitHub Pages

**Note:** GitHub Pages is better suited for static sites. For Next.js with API routes, use Vercel or Netlify.

```bash
# Install gh-pages
npm install --save-dev gh-pages

# Add to package.json scripts:
"deploy": "next build && next export && gh-pages -d out"

# Deploy
npm run deploy
```

---

## 🚀 Continuous Deployment

### Automatic Deployment on Push

**Vercel:** Automatically deploys on every push to `main`

**Netlify:** Automatically deploys on every push to `main`

**GitHub Actions:** Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run build
      # Add deployment steps here
```

---

## 🔧 Environment-Specific Configurations

### Development
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Staging
```env
NEXT_PUBLIC_API_URL=https://staging-api.nexmex.com
```

### Production
```env
NEXT_PUBLIC_API_URL=https://api.nexmex.com
```

---

## ✅ Post-Deployment Checklist

- [ ] Site is accessible
- [ ] All pages load correctly
- [ ] API connection works
- [ ] Images load properly
- [ ] Forms submit successfully
- [ ] Mobile responsive
- [ ] HTTPS enabled
- [ ] Custom domain configured (if applicable)
- [ ] Analytics configured
- [ ] Error tracking setup (Sentry, LogRocket)
- [ ] Performance monitoring
- [ ] SEO meta tags present

---

## 🐛 Troubleshooting

### Build Fails
```bash
# Clear cache
rm -rf .next node_modules
npm install
npm run build
```

### API Connection Issues
- Check `NEXT_PUBLIC_API_URL` is set correctly
- Verify backend is running
- Check CORS settings on backend
- Verify network/firewall rules

### Deployment Fails
- Check logs in platform dashboard
- Verify all dependencies in package.json
- Check Node version compatibility
- Verify build command

---

## 📊 Monitoring & Analytics

### Add Google Analytics

1. Get GA tracking ID
2. Add to `.env`:
   ```env
   NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
   ```

### Add Error Tracking (Sentry)

```bash
npm install @sentry/nextjs
npx @sentry/wizard@latest -i nextjs
```

---

## 🔒 Security Best Practices

- [ ] Use HTTPS
- [ ] Set secure headers
- [ ] Sanitize user inputs
- [ ] Use environment variables for secrets
- [ ] Enable rate limiting
- [ ] Regular dependency updates
- [ ] Security audits: `npm audit`

---

## 📞 Need Help?

- **Documentation:** https://nextjs.org/docs
- **Vercel Support:** https://vercel.com/support
- **GitHub Issues:** https://github.com/piyushkatariya-2296/NEXMEX-Frontend/issues

---

**Good luck with your deployment! 🎉**

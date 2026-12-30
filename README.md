# Portfolio CMS System

A full-stack Portfolio CMS monorepo built with React, TypeScript, Firebase, and Tailwind CSS.

## 📁 Structure

```
portfolio-system/
├── apps/
│   ├── portfolio/        ← Public-facing portfolio site
│   └── dashboard/        ← Admin CMS dashboard
├── packages/
│   └── shared/           ← Shared Firebase services & TypeScript types
├── scripts/
│   └── seed.ts           ← Firestore seed script
├── firebase.json
├── firestore.rules
├── storage.rules
└── pnpm-workspace.yaml
```

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [pnpm](https://pnpm.io/) v8+ — `npm install -g pnpm`
- A [Firebase project](https://console.firebase.google.com/)

### 1. Install Dependencies

```bash
cd portfolio-system
pnpm install
```

### 2. Configure Firebase

Copy the `.env.example` files and fill in your Firebase credentials:

```bash
cp apps/portfolio/.env.example apps/portfolio/.env
cp apps/dashboard/.env.example apps/dashboard/.env
```

Edit both `.env` files with your Firebase project config:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### 3. Set Up Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable **Firestore Database**
4. Enable **Firebase Storage**
5. Enable **Firebase Authentication** → Email/Password
6. Create an admin user via Authentication → Add user

### 4. Deploy Security Rules

```bash
npm install -g firebase-tools
firebase login
firebase init  # select Firestore, Storage, Hosting
firebase deploy --only firestore:rules,storage:rules
```

### 5. Seed Database

Update `scripts/seed.ts` with your Firebase config, then run:

```bash
pnpm seed
```

### 6. Run Development Servers

```bash
# Portfolio (http://localhost:3000)
pnpm dev:portfolio

# Dashboard (http://localhost:3001)
pnpm dev:dashboard
```

## 🏗️ Build & Deploy

```bash
# Build both apps
pnpm build

# Configure Firebase hosting targets in .firebaserc
# Then deploy
firebase deploy --only hosting
```

## 📱 Apps

### Portfolio (`apps/portfolio`)
- Dark-themed, glassmorphism design
- Animated hero with typewriter effect
- Skills section with category tabs
- Filterable projects grid
- Animated experience timeline
- Contact form (saves to Firestore)
- Responsive across all screen sizes

### Dashboard (`apps/dashboard`)
- Firebase Auth protected routes
- Projects CRUD with publish/feature toggles
- Experience CRUD with bullet points
- Skills management grouped by category
- Media manager with drag-and-drop upload
- Messages inbox from contact form
- Profile settings with avatar/CV upload

## 🔥 Firebase Collections

| Collection | Description |
|-----------|-------------|
| `/projects/{id}` | Portfolio projects |
| `/experiences/{id}` | Work experience entries |
| `/skills/{id}` | Technical skills |
| `/profile/main` | Single profile document |
| `/messages/{id}` | Contact form submissions |

## 🛠️ Tech Stack

- **React 18** + **TypeScript** + **Vite**
- **Tailwind CSS v3** for styling
- **Framer Motion** for animations
- **React Router v6** for routing
- **React Hook Form** + **Zod** for forms
- **Firebase** (Firestore, Storage, Auth)
- **Lucide React** for icons
- **React Hot Toast** for notifications
- **pnpm Workspaces** for monorepo management

## 👤 Author

**Ahmad Eliwi**  
Front-End Developer (React & Flutter)  
📧 ahmadeliwi544@gmail.com  
🐙 [github.com/Eliwi234](https://github.com/Eliwi234)

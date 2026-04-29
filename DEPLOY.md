# 🚀 SheCare — Deployment Guide

## Step 1: Push to GitHub

```bash
# In VS Code terminal, inside the shecare folder:

git init
git add .
git commit -m "SheCare - Women Safety Platform"

# Go to github.com → New Repository → name it "shecare" → Create
# Then run:
git remote add origin https://github.com/YOUR_USERNAME/shecare.git
git branch -M main
git push -u origin main
```

## Step 2: Deploy on Vercel (Free)

1. Go to **vercel.com** → Sign up with GitHub
2. Click **"New Project"**
3. Import your **shecare** repository
4. Click **Deploy** (Vercel auto-detects Next.js)

## Step 3: Add Environment Variables in Vercel

Go to: Vercel Dashboard → Your Project → Settings → Environment Variables

Add these one by one:

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | Your Neon connection string |
| `NEXTAUTH_SECRET` | Your secret key |
| `NEXTAUTH_URL` | `https://your-project.vercel.app` |

## Step 4: Redeploy

After adding env variables:
- Go to Deployments tab → Click "..." → Redeploy

## Step 5: Run Database Migration on Production

In VS Code terminal:
```bash
# Set your production DATABASE_URL temporarily
set DATABASE_URL=postgresql://your-neon-connection-string

npx prisma db push
npx ts-node --skip-project prisma/seed.ts
```

## Done! 🎉

Your SheCare app is live at: `https://shecare-xxx.vercel.app`

---

## Important Notes:
- GitHub Pages does NOT support Next.js server features — use Vercel instead
- Your `.env` and `.env.local` files are in `.gitignore` — they will NOT be pushed to GitHub (this is correct and safe)
- Add all environment variables manually in Vercel dashboard

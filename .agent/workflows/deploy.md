---
description: how to deploy the application to Vercel
---

# Deploying to Vercel (Recommended)

Since this is a Next.js application, Vercel is the easiest and most optimized platform for deployment.

### 1. Prepare your Code
Ensure all your changes are committed to a Git repository (GitHub, GitLab, or Bitbucket).
```powershell
git add .
git commit -m "Prepare for deployment"
git push origin main
```

### 2. Connect to Vercel
1. Sign in to [Vercel](https://vercel.com).
2. Click **"Add New"** -> **"Project"**.
3. Import your Git repository.

### 3. Configure Environment Variables
Before clicking "Deploy", you MUST add the environment variables from your `.env.local` file to the Vercel project settings:
- `ZOHO_CLIENT_ID`
- `ZOHO_CLIENT_SECRET`
- `NEXTAUTH_SECRET` (if using NextAuth)
- `NEXT_PUBLIC_APP_URL` (Set this to your production domain, e.g., `https://your-app.vercel.app`)

### 4. Update Zoho API Console
Once your app is deployed and you have a production URL:
1. Go to the [Zoho API Console](https://api-console.zoho.com/).
2. Select your Client.
3. Under **Client Details**, update the **Authorized Redirect URIs** to include your production callback:
   - Example: `https://your-app.vercel.app/api/auth/callback/zoho`
   - *Keep the localhost URI if you still want to develop locally.*

### 5. Build and Deploy
Click **Deploy**. Vercel will automatically build the project (`npm run build`) and host it.

---

# Deploying Internally

If you want to host the app on your own server or office network, follow these steps.

## Option A: Direct Server (using PM2)
PM2 is a production process manager that keeps your app running 24/7.

1. **Install PM2**:
   ```powershell
   npm install -g pm2
   ```

2. **Build and Start**:
   ```powershell
   npm run build
   pm2 start npm --name "notes-app" -- run start
   ```

3. **Auto-restart on Reboot**:
   ```powershell
   pm2 save
   pm2 startup
   ```

## Option B: Docker (Containerized)
This is the most reliable way to deploy across different environments.

1. **Create/Update your `.env`**:
   Make sure your `.env.local` contains all Zoho credentials.

2. **Build the Image**:
   ```powershell
   docker build -t internal-notes-app .
   ```

3. **Run the Container**:
   ```powershell
   docker run -d -p 3000:3000 --name notes-app --env-file .env.local internal-notes-app
   ```

---

# Critical Setup for Internal Domain

When deploying locally, your callback URL must match your server's reachable address.

1. **Get your Server IP/Domain**: e.g., `192.168.1.100` or `notes.corp`.
2. **Update Zoho Console**:
   Add the new callback URL to the [Zoho API Console](https://api-console.zoho.com/):
   - `http://192.168.1.100:3000/api/auth/callback/zoho`
3. **Update `.env`**:
   Ensure `NEXT_PUBLIC_APP_URL` matches this address.

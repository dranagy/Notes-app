---
description: how to upload the project to GitHub
---

# Uploading to GitHub

Follow these steps to upload your project to a new GitHub repository.

### 1. Create a Repository on GitHub
1. Go to [github.com/new](https://github.com/new).
2. Enter a **Repository name** (e.g., `notes-app`).
3. Choose **Public** or **Private**.
4. **Do NOT** initialize with README, .gitignore, or License (you already have these).
5. Click **Create repository**.

### 2. Push your code
Open your terminal in the project folder and run the following commands.

**If this is a NEW repository (never used git):**
```powershell
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```
*(Replace `YOUR_USERNAME` and `YOUR_REPO_NAME` with the actual values from the GitHub page)*

**If you already have git initialized:**
```powershell
git add .
git commit -m "Update application"
git branch -M main
# Check if remote already exists
git remote -v
# If not, add it:
# git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

### 3. Verify
Refresh your GitHub repository page to see your files.

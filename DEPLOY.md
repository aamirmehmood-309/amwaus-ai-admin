# Deployment Guide for superadmin.amwaus.com

This guide explains how to deploy the Admin Dashboard to your VPS/Server (`195.35.8.253`) using the standalone build.

## Prerequisites on the Server
Ensure your server has Node.js (v18+) and PM2 installed.
```bash
# If not installed:
sudo apt update
sudo apt install -y nodejs npm
sudo npm install -g pm2
```

## Step 1: Prepare the Build
Run this command locally to create a production-ready standalone build:
```bash
npm run build
```
This generates a `.next/standalone` folder which contains everything needed to run the app.

## Step 2: Upload Files
You need to upload the contents of the `standalone` folder and the `public` and `.next/static` folders.

File structure on server (e.g., `/var/www/amwaus-admin`):
- `server.js` (from .next/standalone/server.js)
- `.env` (create this with your production configs)
- `public/` (copy from your project root)
- `.next/static/` (copy to `.next/static` inside the standalone folder)

## Step 3: Configure Environment Variables
Create a `.env` file on the server:
```env
PORT=3000
DB_HOST=localhost
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=your_db_name
```

## Step 4: Run with PM2
Start the application using PM2 to keep it running in the background.

```bash
cd /var/www/amwaus-admin
pm2 start server.js --name amwaus-admin --update-env
pm2 save
```

## Step 5: Configure Domain (Nginx Proxy)
If you are using Nginx/Plesk, point your domain `superadmin.amwaus.com` to `http://localhost:3000`.

### Nginx Example Config:
```nginx
server {
    listen 80;
    server_name superadmin.amwaus.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Deployment via Docker (Alternative)
If you prefer Docker, use the included `Dockerfile` and run:
```bash
docker build -t amwaus-admin .
docker run -p 3000:3000 --env-file .env amwaus-admin
```

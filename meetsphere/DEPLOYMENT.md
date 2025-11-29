# Deploying MeetSphere to Render

This guide will walk you through deploying MeetSphere to **Render.com** using their free tier. We will deploy the **Backend** as a Web Service and the **Frontend** as a Static Site.

## Prerequisites

1.  **Render Account**: [Sign up here](https://render.com/).
2.  **GitHub Repository**: Push your code to a GitHub repository (public or private).
3.  **MongoDB Atlas Account**: [Sign up here](https://www.mongodb.com/cloud/atlas).
    - Create a **Free Cluster**.
    - Create a **Database User** (username/password).
    - Allow access from **Anywhere (0.0.0.0/0)** in Network Access.
    - Get your **Connection String** (e.g., `mongodb+srv://<user>:<password>@cluster0.mongodb.net/meetsphere?retryWrites=true&w=majority`).

---

## Step 1: Deploy the Backend (Web Service)

1.  Go to your [Render Dashboard](https://dashboard.render.com/).
2.  Click **New +** -> **Web Service**.
3.  Connect your GitHub repository.
4.  Configure the service:
    -   **Name**: `meetsphere-backend`
    -   **Root Directory**: `backend`
    -   **Runtime**: `Node`
    -   **Build Command**: `npm install && npm run build`
    -   **Start Command**: `npm start`
    -   **Instance Type**: Free
5.  **Environment Variables** (Advanced -> Add Environment Variable):
    -   `MONGO_URI`: Your MongoDB Atlas connection string.
    -   `JWT_SECRET`: A secure random string.
    -   `CLIENT_URL`: `https://meetsphere-frontend.onrender.com` (You won't have this yet, so put `*` for now and update it later).
6.  Click **Create Web Service**.
7.  **Copy the Backend URL**: Once deployed, copy the URL (e.g., `https://meetsphere-backend.onrender.com`).

---

## Step 2: Deploy the Frontend (Static Site)

1.  Go to your [Render Dashboard](https://dashboard.render.com/).
2.  Click **New +** -> **Static Site**.
3.  Connect your GitHub repository.
4.  Configure the site:
    -   **Name**: `meetsphere-frontend`
    -   **Root Directory**: `frontend`
    -   **Build Command**: `npm install && npm run build`
    -   **Publish Directory**: `dist`
5.  **Environment Variables**:
    -   `VITE_API_URL`: `https://meetsphere-backend.onrender.com/api` (Paste your Backend URL + `/api`)
    -   `VITE_SOCKET_URL`: `https://meetsphere-backend.onrender.com` (Paste your Backend URL)
6.  Click **Create Static Site**.
7.  **Copy the Frontend URL**: Once deployed, copy the URL (e.g., `https://meetsphere-frontend.onrender.com`).

---

## Step 3: Final Configuration

1.  **Update Backend CORS**:
    -   Go back to your **Backend Web Service** on Render.
    -   Go to **Environment**.
    -   Edit `CLIENT_URL` and set it to your actual **Frontend URL** (no trailing slash).
    -   Save Changes. Render will automatically redeploy.

2.  **Done!**
    Visit your Frontend URL to start using MeetSphere.

---

## Troubleshooting

-   **White Screen / API Errors**: Check the browser console. If you see CORS errors, ensure `CLIENT_URL` in the backend matches your frontend URL exactly.
-   **Socket Connection Fails**: Ensure `VITE_SOCKET_URL` is set correctly in the Frontend Environment Variables. It should NOT have `/api` at the end.
-   **Build Fails**: Check the logs in the Render dashboard. Ensure `Root Directory` is set correctly for both services.

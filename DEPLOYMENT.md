# 🚀 Deployment Guide - AI Mock Interviewer

## Backend Deployment (Render)

### Step 1: Setup MongoDB Atlas (Free Cloud Database)

1. **Create MongoDB Atlas Account**
   - Go to [https://www.mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register)
   - Sign up for a free account

2. **Create a Cluster**
   - Click "Build a Database"
   - Select **FREE** tier (M0 Sandbox)
   - Choose a cloud provider and region (closest to you)
   - Click "Create Cluster"

3. **Setup Database Access**
   - Go to "Database Access" in left sidebar
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Create username and password (save these!)
   - Set privileges to "Read and write to any database"
   - Click "Add User"

4. **Setup Network Access**
   - Go to "Network Access" in left sidebar
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (0.0.0.0/0)
   - Click "Confirm"

5. **Get Connection String**
   - Go to "Database" in left sidebar
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string (looks like: `mongodb+srv://username:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`)
   - Replace `<password>` with your actual database user password
   - Add database name at the end: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/ai-interviewer?retryWrites=true&w=majority`

---

### Step 2: Deploy Backend to Render

1. **Push Code to GitHub**
   ```bash
   git add .
   git commit -m "Prepare for deployment"
   git push origin main
   ```

2. **Create Render Account**
   - Go to [https://render.com](https://render.com)
   - Sign up with GitHub

3. **Create New Web Service**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select your repository: `Composable-AI-Mock-Interviewer`

4. **Configure Service**
   - **Name**: `ai-mock-interviewer-backend` (or your choice)
   - **Region**: Choose closest to you
   - **Branch**: `main`
   - **Root Directory**: Leave blank
   - **Runtime**: `Node`
   - **Build Command**: `cd server && npm install`
   - **Start Command**: `cd server && npm start`
   - **Plan**: Select **Free**

5. **Add Environment Variables**
   Click "Advanced" → "Add Environment Variable" and add these:

   | Key | Value |
   |-----|-------|
   | `MONGODB_URI` | Your MongoDB Atlas connection string from Step 1 |
   | `GEMINI_API_KEY` | Your Google Gemini API key: `AIzaSyCXF0-kFfn2_Sc7YYiZMaPUA6qBjtLYX-k` |
   | `JWT_SECRET` | Generate a random string (e.g., `your_super_secret_jwt_key_change_this_123456`) |
   | `NODE_ENV` | `production` |

6. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment (5-10 minutes)
   - Once deployed, copy your backend URL (e.g., `https://ai-mock-interviewer-backend.onrender.com`)

---

### Step 3: Update Frontend to Use Deployed Backend

1. **Create Environment Variable File**
   
   Create `client/.env` file:
   ```env
   VITE_API_URL=https://your-backend-url.onrender.com
   ```
   Replace `your-backend-url` with your actual Render backend URL.

2. **Update Frontend API Calls**
   
   You need to update the API base URL in these files:
   - `client/src/components/Auth.jsx`
   - `client/src/components/Dashboard.jsx`
   - `client/src/components/InterviewRoom.jsx`

   **Option A: Quick Fix (Hardcode URL)**
   
   Replace all instances of `http://localhost:5000` with your Render backend URL.
   
   **Option B: Better Approach (Use Environment Variable)**
   
   Create `client/src/config.js`:
   ```javascript
   export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
   ```
   
   Then in each component, import and use:
   ```javascript
   import { API_URL } from '../config';
   
   // Replace http://localhost:5000 with API_URL
   const response = await axios.post(`${API_URL}/api/auth/login`, formData);
   ```

3. **Rebuild Frontend**
   ```bash
   cd client
   npm run build
   ```

4. **Redeploy to Netlify**
   - Commit and push changes to GitHub
   - Netlify will auto-deploy
   - Or manually drag-drop the new `client/dist` folder to Netlify

---

## Testing Your Deployment

1. **Test Backend API**
   - Visit: `https://your-backend-url.onrender.com/api/dashboard/stats`
   - You should see an error (expected - requires authentication)
   - If you see this, backend is running!

2. **Test Full Application**
   - Open your Netlify frontend URL
   - Try signing up with a new account
   - Start an interview
   - Verify everything works end-to-end

---

## Important Notes

⚠️ **Render Free Tier Limitations:**
- Services spin down after 15 minutes of inactivity
- First request after inactivity may take 30-60 seconds (cold start)
- 750 hours/month free (enough for one service running 24/7)

⚠️ **MongoDB Atlas Free Tier:**
- 512 MB storage
- Shared resources
- Perfect for development/demo

💡 **Tips:**
- Keep your API keys secure
- Don't commit `.env` files to Git
- Monitor your Render logs for errors
- Check MongoDB Atlas metrics for database usage

---

## Troubleshooting

**Backend won't start:**
- Check Render logs for errors
- Verify all environment variables are set correctly
- Ensure MongoDB connection string is correct

**Frontend can't connect to backend:**
- Check CORS settings in backend
- Verify API URL is correct in frontend
- Check browser console for errors

**Database connection errors:**
- Verify MongoDB Atlas IP whitelist includes 0.0.0.0/0
- Check database user credentials
- Ensure connection string format is correct

---

## Need Help?

- **Render Docs**: [https://render.com/docs](https://render.com/docs)
- **MongoDB Atlas Docs**: [https://docs.atlas.mongodb.com](https://docs.atlas.mongodb.com)
- **Netlify Docs**: [https://docs.netlify.com](https://docs.netlify.com)

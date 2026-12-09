# 🧠 MemoryVault AI – Your Second Brain

An AI-powered personal knowledge management platform built with the **MERN stack**, **Gemini API**, **Tesseract.js OCR**, and **Cloudinary**. Store notes, links, images, PDFs, and voice memos in one place—and find anything using natural language.

---

## 🌐 Live Demo

- **Frontend (Netlify):** [https://sammemoryvault-ai.netlify.app](https://sammemoryvault-ai.netlify.app)
- **Backend API (Render):** [https://memoryvault-ai-gzg9.onrender.com](https://memoryvault-ai-gzg9.onrender.com)

> **Note:** The backend is hosted on Render's free tier, so the first request after 15 minutes of inactivity may take ~30 seconds to wake up.

---

## ✨ Key Features

- **🔐 Secure Authentication:** User registration and login with JWT (JSON Web Tokens) and `bcryptjs` password hashing.
- **📁 Multi-Format Uploads:** Save text notes, website/YouTube links, and upload images, PDFs, or documents securely to **Cloudinary** via **Multer**.
- **🤖 AI Auto-Categorization & Smart Tags:** Automatically assigns categories (`Java`, `React`, `Interview`, `Finance`, `Personal`, etc.) and generates relevant `#tags` using the **Gemini API**.
- **🔍 Natural Language AI Search:** Search your vault by meaning rather than exact keywords (e.g., *"Show me my Java interview notes"*).
- **👁️ OCR for Screenshots & Images:** Extracts text from uploaded images using **Tesseract.js**, making screenshots searchable and AI-taggable.
- **📝 AI Summaries:** One-click generation of concise summaries, key points, and action items for any saved memory.
- **🎙️ Voice Notes (Speech-to-Text):** Record voice notes directly in the browser using the Web Speech API.
- **📊 Analytics Dashboard:** Visualizes total memories, category breakdowns, and memory types using **Chart.js**.
- **⭐ Organization:** Favorite, bookmark, and filter memories by category.

---

## 🛠️ Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, React Router, Axios, Lucide React, Chart.js (`react-chartjs-2`)
- **Backend:** Node.js, Express.js, Mongoose
- **Database:** MongoDB Atlas
- **AI & OCR:** Google Gemini API (`@google/genai`), Tesseract.js
- **Storage & Uploads:** Cloudinary, Multer
- **Deployment:** Netlify (Frontend), Render (Backend)

---

## 📂 Project Structure

```text
memoryvault-ai/
├── backend/
│   ├── config/
│   │   ├── cloudinary.js
│   │   └── db.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── uploadMiddleware.js
│   ├── models/
│   │   ├── Memory.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── memoryRoutes.js
│   ├── utils/
│   │   ├── aiHelper.js
│   │   └── ocrHelper.js
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── Analytics.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── App.jsx
│   │   └── index.css
│   ├── netlify.toml
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## 🚀 Local Setup

### 1. Clone the repository
```bash
git clone [https://github.com/SambhajiKunnurkar/memoryvault-ai.git](https://github.com/SambhajiKunnurkar/memoryvault-ai.git)
cd memoryvault-ai
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file inside `backend/` with the following variables:
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret_key
GEMINI_API_KEY=your_google_ai_studio_api_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```
Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.
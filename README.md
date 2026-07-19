# SmartHire 💼 | AI-Powered hiring platform

SmartHire is a full-stack, containerized SaaS platform that streamlines candidate screenings and recruiter hiring workflows. It leverages artificial intelligence to parse candidate resumes, calculate instant ATS compatibility scores, compile strengths/improvements, generate custom interview prep sheets, and orchestrate application updates.

Designed as a modern portfolio project, the architecture utilizes clean MVC separations, strict middleware authentication, structured schema connections, and a self-contained local fallback engine for offline development.

---

## 🌟 Key Features

### 👤 Candidates
* **Dynamic Profile Manager:** Configure career titles, bio summaries, contact lines, and skill keywords.
* **Intelligent Resume Parser:** Drag-and-drop file uploader (supports PDF/TXT) that extracts text automatically.
* **AI Evaluation Panel:** Instant ATS scoring, profile summaries, categorized resume strengths, and growth recommendations.
* **Tailored Mock Interview Sheets:** 5 custom technical and situational interview questions generated directly from candidate credentials.
* **Central Application Tracker:** Trace job applications with real-time status badges (*Applied*, *Shortlisted*, *Rejected*).

### 👥 Recruiters
* **Interactive Job Manager:** Create, review, update, and delete job postings with distinct filters.
* **Candidate Review Suite:** Inspect applicant profiles, download active resumes, and review AI suitability reports.
* **One-Click Decision Pipeline:** Fast-track screenings by marking applicants as Shortlisted or Rejected.
* **Real-time Stats Dashboard:** Track openings, active applicant count, and shortlist ratios instantly.

### 🤖 Intelligent Fallback Engine
* SmartHire is built to work out-of-the-box. If no `OPENAI_API_KEY` is provided, the platform automatically switches to an internal heuristic evaluator. It parses technologies (React, Node, Docker, etc.) to calculate ATS compatibility, compile insights, and draft interview questions without external API dependency.

---

## 🛠 Tech Stack

* **Frontend:** React.js 18 (Vite, fast build reload), React Router 6 (SPA client routes), Tailwind CSS 3 (glassmorphic styling details), Axios (API requests), Lucide React (clean interface icons).
* **Backend:** Node.js, Express.js (REST API architecture), Multer (file streams), PDF-Parse (resume text extraction).
* **Database:** MongoDB, Mongoose (schema validation & indexing).
* **Authentication:** JSON Web Tokens (JWT), BcryptJS (password hashing).
* **Logging:** Morgan (request streams), Winston (error and debug log files).
* **Environment & Containers:** Docker, Docker Compose, Dotenv.

---

## 📁 Folder Structure

```
smarthire/
├── docker-compose.yml
├── README.md
├── .env.example
├── screenshots/
│   ├── landing_page.png
│   ├── login.png
│   ├── candidate_dashboard.png
│   ├── recruiter_dashboard.png
│   ├── job_listing.png
│   ├── resume_upload.png
│   └── ai_analysis.png
├── backend/
│   ├── server.js
│   ├── Dockerfile
│   ├── package.json
│   ├── .env
│   ├── config/
│   │   ├── db.js
│   │   └── logger.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── jobController.js
│   │   ├── applicationController.js
│   │   └── resumeController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── uploadMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Job.js
│   │   ├── Application.js
│   │   └── Resume.js
│   └── routes/
│       ├── authRoutes.js
│       ├── jobRoutes.js
│       ├── applicationRoutes.js
│       └── resumeRoutes.js
└── frontend/
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── index.html
    ├── Dockerfile
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── components/
        │   ├── Navbar.jsx
        │   ├── Footer.jsx
        │   ├── ProtectedRoute.jsx
        │   ├── Spinner.jsx
        │   └── Toast.jsx
        ├── context/
        │   └── AuthContext.jsx
        └── pages/
            ├── LandingPage.jsx
            ├── Login.jsx
            ├── Register.jsx
            ├── CandidateDashboard.jsx
            ├── RecruiterDashboard.jsx
            └── JobsList.jsx
```

---

## ⚙️ Environment Variables

A `.env.example` file is included at the root and backend levels. Copy this template to `.env` to customize settings.

```bash
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGO_URI=mongodb://127.0.0.1:27017/smarthire

# JWT Authentication Config
JWT_SECRET=smarthire_jwt_secret_key_123
JWT_EXPIRE=30d

# OpenAI API Key
# (Leave as dummy_key to run local mock parser)
OPENAI_API_KEY=your_openai_api_key_here

# Frontend Configuration
# (Set VITE_API_URL to point to backend port)
VITE_API_URL=http://localhost:5000
```

---

## 🚀 Installation & Running

You can spin up the application in two ways: using Docker Compose (Recommended) or running services individually.

### Method 1: Using Docker Compose (Quickest)

1. Make sure you have **Docker** and **Docker Compose** installed.
2. In the root directory, build and run the services:
   ```bash
   docker-compose up --build
   ```
3. Open your browser and navigate to:
   * **Frontend:** `http://localhost:3000`
   * **Backend Health Check:** `http://localhost:5000/health`
4. The MongoDB database instance will start automatically and cache data in a named volume (`mongo-data`).

### Method 2: Running Locally (Individual Services)

#### Prerequisites
* Node.js (v18+)
* MongoDB Server (running on localhost port `27017`)

#### 1. Setup Backend
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure the `.env` file (if different from default configurations).
4. Run the API server:
   ```bash
   # Production mode
   npm start
   
   # Development hot-reload mode
   npm run dev
   ```

#### 2. Setup Frontend
1. Navigate to the frontend folder:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the Vite development server:
   ```bash
   npm run dev
   ```
4. Access the web app at `http://localhost:3000`.

---

## 🔌 API Overview

### 🔐 Authentication (`/api/auth`)
* `POST /register` - Register a candidate or recruiter (Creates JWT)
* `POST /login` - Login, validates email/password (Returns token + user)
* `GET /me` - Get logged-in user profile details (Requires token)
* `PUT /profile` - Update profile bio, phone, title, company, or skills (Requires token)

### 💼 Jobs (`/api/jobs`)
* `GET /` - List all active jobs (Optional query parameters: `search`, `location`, `type`)
* `GET /:id` - Get details of a single job
* `POST /` - Post a new job (Recruiters only)
* `PUT /:id` - Edit a job posting (Recruiter job owner only)
* `DELETE /:id` - Delete a job posting (Recruiter job owner only)

### 📄 Resumes (`/api/resumes`)
* `POST /upload` - Upload PDF/TXT resume and triggers AI parsing (Candidates only)
* `GET /my-resume` - Fetch uploaded resume and AI evaluations (Candidates only)

### 📝 Applications (`/api/applications`)
* `POST /` - Submit job application (Candidate only, ties candidate's resume)
* `GET /candidate` - Track own application list and review statuses (Candidate only)
* `GET /job/:jobId` - View list of applicants and AI scores for a specific job (Recruiter owner only)
* `PATCH /:id/status` - Update candidate status to 'Shortlisted' or 'Rejected' (Recruiter owner only)

---

## 📸 Screenshots

### Landing Page
![Landing Page](./screenshots/landing_page.png)

### Login Page
![Login Page](./screenshots/login.png)

### Candidate Dashboard
![Candidate Dashboard](./screenshots/candidate_dashboard.png)

### Resume Upload View
![Resume Upload View](./screenshots/resume_upload.png)

### AI Evaluation & Analysis
![AI Evaluation](./screenshots/ai_analysis.png)

### Recruiter Dashboard
![Recruiter Dashboard](./screenshots/recruiter_dashboard.png)

### Job Listing split-screen
![Job Listing](./screenshots/job_listing.png)

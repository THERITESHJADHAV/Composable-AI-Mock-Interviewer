# 🎤 AI Mock Interviewer

> **An intelligent, adaptive interview platform powered by Google Gemini AI that helps candidates practice and improve their interview skills through real-time feedback and comprehensive performance analysis.**

[![Live Demo](https://img.shields.io/badge/demo-live-success)](https://composable-ai-mock-interview-ritzii.netlify.app/))
[![License](https://img.shields.io/badge/license-MIT-green)]()

---

## 📋 Table of Contents

- [🎯 About the Project](#-about-the-project)
- [✨ Key Features](#-key-features)
- [🛠️ Tech Stack](#%EF%B8%8F-tech-stack)
- [🏗️ System Architecture](#%EF%B8%8F-system-architecture)
- [🗄️ Database Schema](#%EF%B8%8F-database-schema)
- [🔄 Interview Flow](-interview-flow)
- [🚀 Getting Started](#-getting-started)
- [🌐 Deployment](#-deployment)
- [📡 API Documentation](#-api-documentation)
- [📁 Project Structure](#-project-structure)
- [🔮 Future Enhancements](#-future-enhancements)
- [🤝 Contributing](#-contributing)
- [License](#-license)

---

## 🎯 About the Project

The **AI Mock Interviewer** is a full-stack web application designed to simulate real interview scenarios using advanced AI technology. It provides candidates with a safe environment to practice interviews, receive instant feedback, and track their progress over time.

### Why This Project?

- **Personalized Practice**: Tailored questions based on your role, experience, and previous answers
- **Real-time Feedback**: Get instant evaluation on your responses with actionable insights
- **Comprehensive Analytics**: Track your performance across multiple interviews
- **Adaptive Learning**: AI adjusts difficulty and focus areas based on your performance
- **Resume Analysis**: Upload your resume for context-aware questions

### Live Demo

🌐 **Frontend**: [https://composable-ai-mock-interview-ritzii.netlify.app/](https://composable-ai-mock-interview-ritzii.netlify.app/)  
🔗 **Backend API**: [https://composable-ai-mock-interviewer.onrender.com](https://composable-ai-mock-interviewer.onrender.com)

---
<div align="center">
  <video src="https://raw.githubusercontent.com/THERITESHJADHAV/Composable-AI-Mock-Interviewer/main/docs/composable-ai-mock-interview%20demonstrative%20video%20view.mp4" width="100%" controls>
    Your browser does not support the video tag.
  </video>
</div>

## ✨ Key Features

### 🤖 **AI-Powered Interviews**
- **Adaptive Questioning**: Gemini AI generates contextual follow-up questions based on your answers
- **Multiple Interview Types**: Technical, Behavioral, and HR interviews
- **Resume Parsing**: Upload PDF/DOCX resumes for personalized questions
- **Job Description Analysis**: Paste job descriptions for role-specific preparation

### 📊 **Real-time Feedback**
- **Instant Scoring**: Get scored (1-10) on every answer
- **Strength Identification**: AI highlights what you did well
- **Improvement Suggestions**: Actionable feedback to enhance your responses
- **Live Analysis Dashboard**: See your performance metrics in real-time

### 🎙️ **Voice Interaction**
- **Speech-to-Text**: Answer questions using your voice
- **Text-to-Speech**: Hear questions read aloud
- **Natural Conversation**: Practice speaking skills in a realistic setting

### 📈 **Performance Tracking**
- **Interview History**: Review all past interviews
- **Detailed Reports**: Comprehensive analysis with strengths, weaknesses, and recommendations
- **Progress Monitoring**: Track improvement over time
- **Weakness Patterns**: Identify recurring areas for improvement

### 🎨 **Modern UI/UX**
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Dark Mode**: Easy on the eyes during long practice sessions
- **Smooth Animations**: Framer Motion for delightful interactions
- **Glassmorphism**: Modern, premium design aesthetic

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| **React 18** | UI library for building interactive components |
| **Vite** | Fast build tool and dev server |
| **Tailwind CSS** | Utility-first CSS framework for styling |
| **Framer Motion** | Animation library for smooth transitions |
| **Axios** | HTTP client for API requests |
| **React Router** | Client-side routing |
| **Lucide React** | Beautiful icon library |
| **React Dropzone** | File upload handling |

### Backend
| Technology | Purpose |
|------------|---------|
| **Node.js** | JavaScript runtime environment |
| **Express.js** | Web application framework |
| **MongoDB** | NoSQL database for data storage |
| **Mongoose** | MongoDB object modeling |
| **JWT** | Secure authentication tokens |
| **Bcrypt** | Password hashing |
| **Multer** | File upload middleware |
| **PDF-Parse** | PDF resume parsing |
| **Mammoth** | DOCX resume parsing |

### AI & APIs
| Technology | Purpose |
|------------|---------|
| **Google Gemini API** | AI model for question generation and evaluation |
| **Gemma 3 27B IT** | Specific model variant for interview intelligence |

### Deployment & Infrastructure
| Platform | Purpose |
|----------|---------|
| **Netlify** | Frontend hosting with CDN |
| **Render** | Backend hosting with auto-deploy |
| **MongoDB Atlas** | Cloud database hosting |

---

## 🏗️ System Architecture

The application follows a modern **three-tier architecture** with clear separation of concerns:

![Architecture Diagram](./docs/images/architecture.png)

### Architecture Layers

#### 1. **Frontend Layer (Netlify)**
- **React + Vite Application**: Fast, modern development experience
- **Component Structure**:
  - `Auth`: Login/Signup with JWT token management
  - `Dashboard`: Interview history and analytics
  - `InterviewRoom`: Live interview session with real-time feedback
  - `Report`: Detailed performance analysis
- **State Management**: React hooks for local state
- **API Communication**: Axios for HTTP requests with interceptors

#### 2. **Backend Layer (Render)**
- **Node.js + Express Server**: RESTful API architecture
- **Authentication**: JWT-based secure authentication
- **File Processing**: Multer for resume uploads, PDF/DOCX parsing
- **API Endpoints**:
  - `/api/auth/*` - Authentication routes
  - `/api/interview/*` - Interview management
  - `/api/dashboard/*` - Analytics and history

#### 3. **AI Layer (Google Gemini)**
- **Composable Block Architecture**:
  - **Question Generator**: Creates adaptive, contextual questions
  - **Evaluator**: Scores answers and provides feedback
  - **Report Generator**: Generates comprehensive performance reports
- **Context Management**: Maintains conversation history for coherent interviews

#### 4. **Database Layer (MongoDB Atlas)**
- **User Collection**: User profiles and authentication
- **Interview Collection**: Interview sessions and results
- **Session Data**: Live interview state and progress

---

## 🗄️ Database Schema

![Database Schema](./docs/images/database-schema.png)

### Collections

#### **User Collection**
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique, indexed),
  password: String (bcrypt hashed),
  createdAt: Date
}
```

#### **Interview Collection**
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  role: String,                    // e.g., "Software Engineer"
  type: String,                    // "technical" | "behavioral" | "hr"
  context: String,                 // Additional context from user
  jobDescription: String,          // Job posting details
  resumeText: String,              // Parsed resume content
  turns: [
    {
      role: String,                // "interviewer" | "candidate"
      content: String,             // Question or answer text
      evaluation: {                // Only for candidate turns
        score: Number,             // 1-10
        feedback: String,
        strengths: [String]
      }
    }
  ],
  report: {
    overallScore: Number,
    strengths: [String],
    weaknesses: [String],
    areasForImprovement: [String],
    recommendations: [String],
    verdict: String
  },
  createdAt: Date
}
```

### Indexes
- `User.email`: Unique index for fast lookup
- `Interview.userId`: Index for user's interview history
- `Interview.createdAt`: Index for sorting by date

---

## 🔄 Interview Flow

![Interview Flow Diagram](./docs/images/interview-flow.png)

### Step-by-Step Process

1. **User Authentication**
   - Sign up or log in with email/password
   - JWT token stored in localStorage
   - Token sent with all authenticated requests

2. **Interview Setup**
   - Select target role (e.g., "Full Stack Developer")
   - Choose interview type (Technical/Behavioral/HR)
   - Upload resume (optional, PDF/DOCX)
   - Paste job description (optional)
   - Add additional context

3. **Interview Start**
   - AI analyzes resume, job description, and context
   - Generates personalized opening question
   - Question is displayed and optionally read aloud

4. **Interview Loop (5 Rounds)**
   - **User Answers**: Type or speak your answer
   - **AI Evaluation**: Answer is scored and analyzed
   - **Real-time Feedback**: Score, strengths, and tips displayed
   - **Next Question**: AI generates adaptive follow-up question
   - Repeat for 5 total questions

5. **Interview Complete**
   - Final message from AI
   - Transition to report generation

6. **Final Report Generation**
   - AI analyzes all answers holistically
   - Generates comprehensive report:
     - Overall performance score
     - Key strengths identified
     - Areas for improvement
     - Specific recommendations
     - Final verdict

7. **Dashboard Update**
   - Interview saved to history
   - Statistics updated
   - Report available for future review

---

## 🚀 Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **MongoDB** (local) or **MongoDB Atlas** account - [Sign up](https://www.mongodb.com/cloud/atlas)
- **Google Gemini API Key** - [Get API Key](https://makersuite.google.com/app/apikey)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/THERITESHJADHAV/Composable-AI-Mock-Interviewer.git
   cd Composable-AI-Mock-Interviewer
   ```

2. **Install all dependencies**
   ```bash
   npm run install-all
   ```
   This will install dependencies for root, client, and server.

3. **Configure environment variables**

   **Backend** (`server/.env`):
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   MONGODB_URI=mongodb://127.0.0.1:27017/ai-interviewer
   JWT_SECRET=your_super_secret_jwt_key_here
   PORT=5000
   ```

   **Frontend** (`client/.env`):
   ```env
   VITE_API_URL=http://localhost:5000
   ```

4. **Start MongoDB** (if using local MongoDB)
   ```bash
   mongod
   ```

5. **Run the application**
   ```bash
   npm run dev
   ```

   This starts both frontend and backend concurrently:
   - Frontend: http://localhost:5173
   - Backend: http://localhost:5000

### Development Scripts

```bash
# Install all dependencies
npm run install-all

# Run both frontend and backend
npm run dev

# Run only backend
npm run dev:server

# Run only frontend
npm run dev:client

# Build frontend for production
cd client && npm run build
```

---

## 🌐 Deployment

The application is deployed using modern cloud platforms for optimal performance and scalability.

### Deployed URLs

- **Frontend**: https://exquisite-pixie-089d77.netlify.app/
- **Backend**: https://composable-ai-mock-interviewer.onrender.com
- **Database**: MongoDB Atlas (Cloud)

### Deployment Guide

For detailed deployment instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md)

#### Quick Deployment Steps

**Backend (Render)**:
1. Push code to GitHub
2. Connect Render to your repository
3. Set environment variables (MONGODB_URI, GEMINI_API_KEY, JWT_SECRET)
4. Deploy

**Frontend (Netlify)**:
1. Build the project: `cd client && npm run build`
2. Drag and drop `client/dist` folder to Netlify
3. Or connect GitHub for auto-deploy

**Database (MongoDB Atlas)**:
1. Create free cluster
2. Setup database user
3. Whitelist all IPs (0.0.0.0/0)
4. Get connection string

---

## 📡 API Documentation

### Authentication Endpoints

#### POST `/api/auth/signup`
Create a new user account.

**Request Body**:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response**:
```json
{
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### POST `/api/auth/login`
Authenticate existing user.

**Request Body**:
```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response**: Same as signup

---

### Interview Endpoints

All interview endpoints require authentication (JWT token in Authorization header).

#### POST `/api/interview/start`
Start a new interview session.

**Headers**:
```
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data (if uploading resume)
```

**Request Body** (FormData):
```javascript
{
  role: "Software Engineer",
  type: "technical",
  context: "Preparing for FAANG interviews",
  jobDescription: "Full job posting text...",
  resume: File (optional)
}
```

**Response**:
```json
{
  "interviewId": "interview_id",
  "question": "AI generated first question",
  "history": [
    {
      "role": "interviewer",
      "content": "First question text"
    }
  ],
  "metadata": {
    "resumeText": "Parsed resume content",
    "jobDescription": "Job description"
  }
}
```

#### POST `/api/interview/next`
Submit answer and get next question.

**Request Body**:
```json
{
  "interviewId": "interview_id",
  "answer": "User's answer text",
  "history": [...previous_turns],
  "metadata": {...},
  "role": "Software Engineer",
  "type": "technical"
}
```

**Response**:
```json
{
  "question": "Next AI generated question",
  "evaluation": {
    "score": 8,
    "feedback": "Great answer! You demonstrated...",
    "strengths": ["Clear communication", "Technical depth"]
  },
  "history": [...updated_history]
}
```

#### POST `/api/interview/report`
Generate final interview report.

**Request Body**:
```json
{
  "interviewId": "interview_id",
  "history": [...all_turns],
  "role": "Software Engineer",
  "type": "technical"
}
```

**Response**:
```json
{
  "overallScore": 7.5,
  "strengths": [
    "Strong technical knowledge",
    "Clear communication"
  ],
  "weaknesses": [
    "Could provide more specific examples",
    "Time management in responses"
  ],
  "areasForImprovement": [
    "Practice STAR method for behavioral questions",
    "Study system design patterns"
  ],
  "recommendations": [
    "Review common algorithms",
    "Practice mock interviews weekly"
  ],
  "verdict": "Strong candidate with room for improvement..."
}
```

---

### Dashboard Endpoints

#### GET `/api/dashboard/stats`
Get user's interview statistics.

**Response**:
```json
{
  "totalInterviews": 15,
  "completedInterviews": 12,
  "topWeaknesses": [
    { "text": "System design", "count": 5 },
    { "text": "Behavioral questions", "count": 3 }
  ],
  "recentActivity": [...recent_interviews]
}
```

#### GET `/api/dashboard/interviews`
Get all user's interviews.

**Response**: Array of interview objects

#### GET `/api/dashboard/interviews/:id`
Get specific interview details.

**Response**: Full interview object with report

---

## 📁 Project Structure

```
Composable-AI-Mock-Interviewer/
├── client/                      # Frontend React application
│   ├── public/                  # Static assets
│   ├── src/
│   │   ├── components/          # React components
│   │   │   ├── Auth.jsx         # Login/Signup component
│   │   │   ├── Dashboard.jsx    # User dashboard
│   │   │   ├── InterviewRoom.jsx # Live interview interface
│   │   │   ├── InterviewReport.jsx # Performance report
│   │   │   └── InterviewSetup.jsx  # Interview configuration
│   │   ├── hooks/               # Custom React hooks
│   │   │   └── useSpeech.js     # Speech recognition hook
│   │   ├── App.jsx              # Main app component
│   │   ├── main.jsx             # Entry point
│   │   └── index.css            # Global styles
│   ├── .env                     # Frontend environment variables
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── server/                      # Backend Node.js application
│   ├── blocks/                  # Composable AI blocks
│   │   ├── questionGenerator.js # Question generation logic
│   │   ├── evaluator.js         # Answer evaluation logic
│   │   └── reportGenerator.js   # Report generation logic
│   ├── middleware/
│   │   └── auth.js              # JWT authentication middleware
│   ├── models/
│   │   ├── User.js              # User schema
│   │   └── Interview.js         # Interview schema
│   ├── .env                     # Backend environment variables
│   ├── index.js                 # Main server file
│   └── package.json
│
├── .gitignore
├── package.json                 # Root package.json
├── render.yaml                  # Render deployment config
├── DEPLOYMENT.md                # Deployment guide
└── README.md                    # This file
```

---

## 🔮 Future Enhancements

### Planned Features

#### 🎯 **Enhanced Interview Types**
- [ ] **Coding Challenges**: Live code editor with syntax highlighting
- [ ] **System Design**: Whiteboard for architecture diagrams
- [ ] **Case Studies**: Business problem-solving scenarios
- [ ] **Group Interviews**: Multi-candidate simulation

#### 📊 **Advanced Analytics**
- [ ] **Performance Trends**: Graph showing improvement over time
- [ ] **Skill Radar Chart**: Visual representation of strengths/weaknesses
- [ ] **Comparison Metrics**: Compare against industry benchmarks
- [ ] **AI Insights**: Predictive analysis of interview success

#### 🤝 **Collaboration Features**
- [ ] **Mentor Mode**: Allow mentors to review and provide feedback
- [ ] **Peer Review**: Share interviews with peers for feedback
- [ ] **Interview Sharing**: Export and share interview reports
- [ ] **Team Accounts**: Organization-wide interview tracking

#### 🎨 **UI/UX Improvements**
- [ ] **Custom Themes**: Light mode, custom color schemes
- [ ] **Accessibility**: WCAG 2.1 AA compliance
- [ ] **Mobile App**: Native iOS/Android applications
- [ ] **Offline Mode**: Practice without internet connection

#### 🔧 **Technical Enhancements**
- [ ] **Multi-language Support**: Interviews in multiple languages
- [ ] **Video Recording**: Record video responses for review
- [ ] **AI Model Options**: Choose between different AI models
- [ ] **Custom Question Banks**: Upload your own question sets
- [ ] **Integration APIs**: Connect with ATS systems

#### 📈 **Business Features**
- [ ] **Premium Tier**: Advanced features for paid users
- [ ] **Company Accounts**: Bulk licensing for organizations
- [ ] **Interview Scheduling**: Calendar integration
- [ ] **Certification**: Issue certificates for completed interviews

---

## 🤝 Contributing

Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

### How to Contribute

1. **Fork the Project**
2. **Create your Feature Branch**
   ```bash
   git checkout -b feature/AmazingFeature
   ```
3. **Commit your Changes**
   ```bash
   git commit -m 'Add some AmazingFeature'
   ```
4. **Push to the Branch**
   ```bash
   git push origin feature/AmazingFeature
   ```
5. **Open a Pull Request**

### Contribution Guidelines

- Follow the existing code style
- Write meaningful commit messages
- Add tests for new features
- Update documentation as needed
- Be respectful and constructive in discussions

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

## 👨‍💻 Author

**Ritesh Jadhav**

- GitHub: [@THERITESHJADHAV](https://github.com/THERITESHJADHAV)
- LinkedIn: [Ritesh Jadhav](https://linkedin.com/in/riteshjadhav)
- Email: riteshjadhav@example.com

---

## 🙏 Acknowledgments

- [Google Gemini AI](https://deepmind.google/technologies/gemini/) for the powerful AI capabilities
- [Netlify](https://www.netlify.com/) for seamless frontend hosting
- [Render](https://render.com/) for reliable backend deployment
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) for cloud database services
- [Lucide Icons](https://lucide.dev/) for beautiful icons
- [Tailwind CSS](https://tailwindcss.com/) for the styling framework
- [Framer Motion](https://www.framer.com/motion/) for smooth animations

---

## 📞 Support

If you have any questions or need help, please:

1. Check the [DEPLOYMENT.md](./DEPLOYMENT.md) for deployment issues
2. Open an issue on GitHub
3. Contact the author

---

<div align="center">

**⭐ Star this repo if you find it helpful!**

Made with ❤️ by Ritesh Jadhav

</div>

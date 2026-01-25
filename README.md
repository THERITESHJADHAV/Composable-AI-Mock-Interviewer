# Composable AI Mock Interviewer

An adaptive AI-powered interview platform built with composable blocks.

## Features
- **Composable Architecture**: Uses discrete blocks for Role, Question Generation, Memory, and Evaluation.
- **Adaptive Questioning**: Gemini-powered logic that adjusts based on candidate responses.
- **Real-time Feedback**: Scores and tips provided after every answer.
- **Audio Mode**: Support for speech-to-text and text-to-speech.
- **Final Report**: Comprehensive performance analysis and verdict.

## Tech Stack
- **Frontend**: Vite + React + Tailwind + Framer Motion
- **Backend**: Node.js + Express + Gemini API
- **AI**: Google Gemini 1.5 Flash

## Setup

1. **Prerequisites**:
   - Node.js installed.
   - A Google Gemini API Key.

2. **Installation**:
   ```bash
   npm run install-all
   ```

3. **Configure API Key**:
   - Open `server/.env`
   - Replace `your_api_key_here` with your actual Gemini API key.

4. **Run the Project**:
   ```bash
   npm run dev
   ```

5. **Access**:
   - Frontend: `http://localhost:5173`
   - Backend: `http://localhost:5000`

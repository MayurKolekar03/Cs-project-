# AI Private Speaking Coach for Introverts

Welcome to the AI Private Speaking Coach! This application is designed to help introverts (and anyone else!) practice their speaking skills in a private, judgment-free environment. It analyzes your speech to provide real-time feedback and actionable insights.

## 🚀 Features

- **Real-time Speech Recording:** Records audio directly from your browser.
- **Audio Processing & Transcription:** Uses OpenAI's Whisper model to accurately transcribe your speech.
- **Grammar & Feedback Analysis:** Analyzes transcriptions using LanguageTool and custom AI to provide constructive feedback on your spoken language.
- **Interactive Dashboard:** View your progress, mistakes, and overall confidence score in a beautiful, responsive UI.

## 🛠️ Technology Stack

- **Frontend:** React.js, Tailwind CSS (Vite or Create React App)
- **Backend:** FastAPI, Python
- **AI & ML:** OpenAI Whisper (`openai-whisper`), `language-tool-python`

---

## 💻 Getting Started

Follow these instructions to set up the project locally on your machine.

### Prerequisites

Ensure you have the following installed:
- [Node.js](https://nodejs.org/en/) (v16 or higher)
- [Python](https://www.python.org/downloads/) (v3.9 or higher)
- [Git](https://git-scm.com/)
- FFmpeg (Required for OpenAI Whisper)
  - **Windows**: Download from [gyan.dev](https://www.gyan.dev/ffmpeg/builds/), extract, and add the `bin` folder to your System PATH.
  - **Mac**: `brew install ffmpeg`
  - **Linux**: `sudo apt install ffmpeg`

### 1. Clone the Repository

```bash
git clone https://github.com/MayurKolekar03/Cs-project-.git
cd "Cs project"
```

### 2. Backend Setup (FastAPI)

Open a terminal and navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment (recommended):

```bash
python -m venv venv
```

Activate the virtual environment:
- **Windows:** `venv\Scripts\activate`
- **Mac/Linux:** `source venv/bin/activate`

Install the required Python packages:

```bash
pip install -r requirements.txt
```

Start the backend server:

```bash
uvicorn main:app --reload
```
The backend API will be running at `http://localhost:8000`.

### 3. Frontend Setup (React)

Open a new terminal window and navigate to the frontend directory:

```bash
cd frontend
```

Install the Node.js dependencies:

```bash
npm install
```

Start the frontend development server:

```bash
npm start
```
The web application will open in your browser at `http://localhost:3000`.

## 📂 Project Structure

```text
├── backend/
│   ├── main.py            # FastAPI application entry point
│   ├── requirements.txt   # Python dependencies
│   ├── models/            # Database / Pydantic models
│   └── services/          # Business logic and AI integrations
│
├── frontend/
│   ├── package.json       # Node.js dependencies
│   ├── public/            # Static assets
│   └── src/               # React components and styles
│       ├── App.jsx
│       ├── index.js
│       ├── index.css
│       └── components/
└── README.md              # Project documentation
```

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](../../issues).

## 📝 License

This project is open-source and available under the [MIT License](LICENSE).

# 🎵 Lyric Replier

A web application that automatically responds to user messages with relevant song lyrics using sentiment analysis and keyword matching. Built with Python Flask backend and React frontend.

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- npm or yarn

### Backend Setup

1. **Create and activate virtual environment:**
   ```bash
   cd backend
   python -m venv .venv
   
   # Windows:
   .venv\Scripts\activate
   
   # Unix/Mac:
   source .venv/bin/activate
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   python -m textblob.download_corpora
   ```

3. **Start the backend server:**
   ```bash
   python backend/app.py
   ```
   
   The backend will be available at: http://127.0.0.1:5000

### Frontend Setup

1. **Install dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```
   
   The frontend will be available at: http://localhost:5173

### Quick Development Setup

Use the provided scripts to start both backend and frontend concurrently:

**Windows:**
```bash
run-dev.bat
```

**Unix/Mac:**
```bash
chmod +x run-dev.sh
./run-dev.sh
```

## 📁 Project Structure

```
LyricReplier/
├─ backend/                 # Python Flask API
│  ├─ app.py               # Main Flask application
│  ├─ requirements.txt     # Python dependencies
│  └─ data/               # Lyrics database
│     └─ lyrics.json      # Song lyrics with sentiment categories
├─ frontend/               # React application
│  ├─ src/                # React source code
│  ├─ cypress/            # E2E tests
│  └─ package.json        # Node.js dependencies
├─ tests/                  # Backend tests
├─ .github/workflows/      # CI/CD pipeline
└─ README.md              # This file
```

## 🔌 API Contract

### Health Check
```bash
curl http://127.0.0.1:5000/health
```

**Response:**
```json
{
  "status": "healthy",
  "service": "lyric-replier",
  "version": "1.0.0"
}
```

### Get All Lyrics
```bash
curl http://127.0.0.1:5000/api/lyrics
```

**Response:**
```json
{
  "happy": [
    {
      "id": "happy_1",
      "lyric": "Here comes the sun, doo-doo-doo-doo, here comes the sun",
      "song": "Here Comes the Sun",
      "artist": "The Beatles",
      "audio_url": "https://example.com/audio/here-comes-the-sun.mp3"
    }
  ],
  "sad": [...],
  "angry": [...],
  "romantic": [...],
  "motivational": [...]
}
```

### Analyze Message and Get Lyric
```bash
curl -X POST http://127.0.0.1:5000/api/reply \
  -H "Content-Type: application/json" \
  -d '{"message":"I love you"}'
```

**Response:**
```json
{
  "message": "I love you",
  "sentiment": "love",
  "lyric": "I will always love you, I will always love you",
  "song": "I Will Always Love You",
  "artist": "Whitney Houston",
  "audio_url": "https://example.com/audio/i-will-always-love-you.mp3"
}
```

### Sentiment Categories

The API analyzes messages and maps them to these sentiment categories:

- **`positive`** → `happy` lyrics
- **`negative`** → `sad` lyrics  
- **`love`** → `romantic` lyrics
- **`angry`** → `angry` lyrics
- **`neutral`** → `motivational` lyrics

## 🧪 Testing

### Backend Tests
```bash
cd backend
python -m pytest tests/ -v --cov=app
```

### Frontend E2E Tests
```bash
cd frontend
npm run test:e2e:open  # Interactive mode
npm run test:e2e        # Headless mode
```

### Run All Tests
```bash
# Backend tests
cd backend && python -m pytest tests/ -v

# Frontend build test
cd frontend && npm run build

# E2E tests (requires both servers running)
cd frontend && npm run test:e2e
```

## 🎯 Features

- **Sentiment Analysis** - Uses TextBlob to analyze message sentiment
- **Smart Categorization** - Maps sentiment to appropriate lyric categories
- **Audio Support** - Optional audio playback for lyrics with audio URLs
- **Search Functionality** - Search through lyrics database
- **Responsive Design** - Modern UI with Tailwind CSS
- **Comprehensive Testing** - Backend pytest + Frontend Cypress E2E tests
- **CI/CD Pipeline** - Automated testing and deployment

## 🔧 Development

### Tech Stack
- **Backend**: Python Flask, TextBlob, CORS
- **Frontend**: React, Vite, Tailwind CSS
- **Testing**: pytest, Cypress
- **CI/CD**: GitHub Actions

### Available Scripts

**Backend:**
- `python backend/app.py` - Start Flask server
- `python -m pytest tests/` - Run tests

**Frontend:**
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run test:e2e` - Run E2E tests

## 📝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/your-username/lyric-replier/issues) page
2. Create a new issue with detailed information
3. Include steps to reproduce any bugs

---

**Happy coding and enjoy the music! 🎶**
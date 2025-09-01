@echo off
REM Lyric Replier Development Startup Script for Windows
REM Starts both backend and frontend servers concurrently

echo 🎵 Starting Lyric Replier Development Environment...
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python is not installed or not in PATH
    pause
    exit /b 1
)

REM Check if npm is installed
npm --version >nul 2>&1
if errorlevel 1 (
    echo ❌ npm is not installed or not in PATH
    pause
    exit /b 1
)

echo ✅ Prerequisites check passed
echo.

REM Check if virtual environment exists
if not exist "backend\.venv" (
    echo ⚠️  Virtual environment not found. Creating one...
    cd backend
    python -m venv .venv
    cd ..
    echo ✅ Virtual environment created
)

REM Install backend dependencies
echo Installing backend dependencies...
cd backend
call .venv\Scripts\activate
pip install -r requirements.txt >nul 2>&1
if errorlevel 1 (
    echo ❌ Failed to install backend dependencies
    pause
    exit /b 1
)
echo ✅ Backend dependencies installed
cd ..

REM Install frontend dependencies
echo Installing frontend dependencies...
cd frontend
if not exist "node_modules" (
    npm install >nul 2>&1
    if errorlevel 1 (
        echo ❌ Failed to install frontend dependencies
        pause
        exit /b 1
    )
    echo ✅ Frontend dependencies installed
) else (
    echo ✅ Frontend dependencies already installed
)
cd ..

echo.
echo 🚀 Starting servers...
echo.

REM Start backend server
echo Starting backend server on http://127.0.0.1:5000
cd backend
start "Backend Server" cmd /k "call .venv\Scripts\activate && python app.py"
cd ..

REM Wait a moment for backend to start
timeout /t 3 /nobreak >nul

REM Start frontend server
echo Starting frontend server on http://localhost:5173
cd frontend
start "Frontend Server" cmd /k "npm run dev"
cd ..

echo.
echo 🎉 Development environment is ready!
echo.
echo 📱 Frontend: http://localhost:5173
echo 🔧 Backend:  http://127.0.0.1:5000
echo 📊 Health:   http://127.0.0.1:5000/health
echo.
echo Both servers are running in separate windows.
echo Close the server windows to stop the servers.
echo.
pause

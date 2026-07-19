@echo off
echo ===================================================
echo               STARTING SMARTHIRE PLATFORM          
echo ===================================================
echo.
echo Launching Backend API Server (with In-Memory MongoDB fallback)...
start cmd /k "title SmartHire Backend && cd backend && npm run dev"

echo.
echo Launching Frontend React App (Vite + Tailwind)...
start cmd /k "title SmartHire Frontend && cd frontend && npm run dev"

echo.
echo Waiting 5 seconds for services to boot up...
timeout /t 5 /nobreak > NUL

echo.
echo Opening SmartHire in your default web browser...
start http://localhost:3000

echo.
echo ===================================================
echo   SmartHire is running! Keep the terminals open.   
echo ===================================================
exit

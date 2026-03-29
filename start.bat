@echo off

REM Start LLM chat program
echo Current directory: %cd%
echo Checking node_modules directory...
if not exist node_modules (    
echo node_modules not found, installing dependencies...
npm install
if %errorlevel% neq 0 (
echo Failed to install dependencies, please check network connection
pause
exit /b 1
)
echo Dependencies installed successfully
)

echo Found node_modules directory
echo Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% equ 0 (
echo Node.js is installed
echo Opening browser...
start http://localhost:3000
echo Starting web server...
node src/index.js
) else (
echo Node.js is not installed or not in PATH
echo Error code: %errorlevel%
pause
exit /b 1
)

pause
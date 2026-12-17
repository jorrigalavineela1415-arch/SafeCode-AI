@echo off
setlocal
cd /d "%~dp0frontend"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found on PATH. Install Node.js 18 or newer and run this file again.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo npm install failed. Check the output above and try again.
    pause
    exit /b 1
  )
)

echo Starting SafeCode AI in your browser...
call npm run dev -- --open
if errorlevel 1 (
  echo The dev server stopped with an error. Check the output above.
  pause
)
endlocal

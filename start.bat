@echo off
echo Starter Enerhaugen Ball, Betting og Bingo...
start "EBBB Server" cmd /k "cd /d %~dp0server && node index.js"
timeout /t 2 /nobreak >nul
start "EBBB Frontend" cmd /k "cd /d %~dp0client && npm run dev"
timeout /t 3 /nobreak >nul
start http://localhost:5173
echo.
echo Appen er oppe pa http://localhost:5173
echo Lukk de to svarte vinduene for a stoppe appen.

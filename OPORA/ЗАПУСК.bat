@echo off
chcp 65001 >nul
title OPORA - Zapusk prilozheniya
cd /d "%~dp0"

echo ========================================================
echo   OPORA - Personalny kabinet rasporyadka i pamyati
echo ========================================================
echo.

python --version >nul 2>nul
if %errorlevel%==0 (
    echo Zapusk lokalnogo servera cherez Python na http://localhost:8080 ...
    start "" http://localhost:8080
    python -m http.server 8080
    goto :eof
)

py --version >nul 2>nul
if %errorlevel%==0 (
    echo Zapusk lokalnogo servera cherez Py Launcher na http://localhost:8080 ...
    start "" http://localhost:8080
    py -m http.server 8080
    goto :eof
)

node --version >nul 2>nul
if %errorlevel%==0 (
    echo Zapusk lokalnogo servera cherez Node.js na http://localhost:8080 ...
    start "" http://localhost:8080
    npx --yes serve -l 8080 .
    goto :eof
)

echo Otkrytie index.html v brauzere po umolchaniyu...
start "" "%~dp0index.html"

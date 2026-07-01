@echo off
title MindAI - Development Server
cd /d "%~dp0"
set NODE_OPTIONS=--openssl-legacy-provider
npm run dev
pause

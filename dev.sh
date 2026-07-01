#!/bin/bash
# ============================================
# MindAI Dev Server Launcher (macOS/Linux)
# ============================================

echo ""
echo "[INFO] Starting MindAI development server..."
echo "[INFO] URL: http://localhost:3000"
echo ""

export NODE_OPTIONS="--openssl-legacy-provider"
npm run dev

read -p "Press any key to exit..."

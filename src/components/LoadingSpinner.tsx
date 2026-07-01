/**
 * components/LoadingSpinner.tsx
 * Component hiển thị trạng thái loading với xoay tròn liên tục
 */

'use client';

import React, { useState, useEffect } from 'react';

interface LoadingSpinnerProps {
  message?: string;
}

const loadingMessages = [
  '🧠 AI đang phân tích văn bản của bạn...',
  '🔍 Đang trích xuất thông tin chính...',
  '📊 Đang xây dựng cấu trúc sơ đồ...',
  '🎨 Đang thêm màu sắc và emoji...',
  '✨ Đang hoàn thiện sơ đồ tư duy...',
  '🔄 Đang tối ưu bố cục...',
  '🚀 Sắp hoàn tất...',
];

export default function LoadingSpinner({
  message = '',
}: LoadingSpinnerProps) {
  const [currentMsgIndex, setCurrentMsgIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentMsgIndex(prev => (prev + 1) % loadingMessages.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-full gap-6 animate-fadeIn">
      {/* Animated Spinner - Xoay liên tục KO dừng */}
      <div className="relative w-24 h-24">
        {/* Outer ring - xoay chậm */}
        <div className="absolute inset-0 rounded-full border-4 border-slate-700 animate-pulse" />
        
        {/* Rotating ring 1 - xoay trái */}
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-neon-cyan animate-spin-slow" />
        
        {/* Rotating ring 2 - xoay phải */}
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-b-neon-purple animate-spin" 
             style={{ animationDirection: 'reverse', borderWidth: '2px' }} />
        
        {/* Rotating ring 3 - xoay trái */}
        <div className="absolute inset-2 rounded-full border-2 border-transparent border-l-neon-pink animate-spin-fast" />
        
        {/* Inner glow */}
        <div className="absolute inset-3 rounded-full bg-gradient-to-br from-neon-cyan/20 via-transparent to-neon-purple/20 animate-pulse" />
      </div>

      {/* Animated dots */}
      <div className="flex gap-2">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-3 h-3 rounded-full"
            style={{
              background: i === 0 ? '#00D9FF' : i === 1 ? '#D946EF' : '#EC4899',
              animation: `bounce 1.4s ease-in-out ${i * 0.2}s infinite`,
            }}
          />
        ))}
      </div>

      {/* Rotating text messages */}
      <div className="text-center min-h-[60px] flex items-center">
        <p className="text-lg font-semibold text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-neon-purple animate-pulse">
          {loadingMessages[currentMsgIndex]}
        </p>
      </div>

      {/* Progress bar */}
      <div className="w-48 h-1 bg-slate-700 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-pink rounded-full animate-progress" />
      </div>
    </div>
  );
}
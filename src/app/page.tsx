/**
 * app/page.tsx
 * Main page component của MindAI application
 * 
 * Chức năng:
 * - Layout responsive (2 cột trên desktop, xếp dọc trên mobile)
 * - Quản lý state chính: markdown, loading, error
 * - Gọi AI service
 * - Hiển thị InputSection & MindmapViewer
 */

'use client';

import React, { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import InputSection from '@/components/InputSection';
import MindmapViewer from '@/components/MindmapViewer';
import LoadingSpinner from '@/components/LoadingSpinner';
import { generateMindmap, cleanMarkdown } from '@/services/ai';

interface AppState {
  markdown: string;
  isLoading: boolean;
  error?: string;
  lastInput: string;
}

export default function Page() {
  // ============================================================================
  // STATE
  // ============================================================================

  const [state, setState] = useState<AppState>({
    markdown: '',
    isLoading: false,
    error: undefined,
    lastInput: '',
  });

  // ============================================================================
  // HANDLERS
  // ============================================================================

  /**
   */
  const handleGenerate = async (
    text: string,
    model?: string,
    tone: 'technical' | 'casual' | 'formal' = 'formal'
  ) => {
    try {
      setState(prev => ({
        ...prev,
        isLoading: true,
        error: undefined,
      }));

      const result = await generateMindmap({
        text,
        tone,
        model,
      });

      if (!result.success) {
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: result.error || 'Không thể tạo sơ đồ',
        }));
        return;
      }

      // Clean markdown
      const cleanedMarkdown = cleanMarkdown(result.markdown);

      // Update state with success
      setState(prev => ({
        ...prev,
        markdown: cleanedMarkdown,
        isLoading: false,
        lastInput: text,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
    }
  };

  // ============================================================================
  // RENDER - CONTENT
  // ============================================================================

  const renderContent = () => {
    if (state.isLoading) {
      return <LoadingSpinner />;
    }

    if (state.error) {
      return (
        <div className="h-full flex items-center justify-center p-8 rounded-2xl glass">
          <div className="text-center">
            <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-red-300 mb-2">Lỗi</h3>
            <p className="text-gray-400">{state.error}</p>
            <button
              onClick={() => setState(prev => ({ ...prev, error: undefined }))}
              className="mt-4 px-6 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-smooth"
            >
              Đóng
            </button>
          </div>
        </div>
      );
    }

    return <MindmapViewer markdown={state.markdown} />;
  };

  // ============================================================================
  // RENDER - MAIN LAYOUT
  // ============================================================================

  return (
    <div className="min-h-screen flex flex-col md:flex-row gap-6 p-6 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header - Desktop only */}
      <div className="hidden md:block fixed top-0 left-0 right-0 h-16 bg-gradient-to-r from-slate-950 to-slate-900 border-b border-slate-800 flex items-center px-6 z-50">
        <div className="flex items-center gap-3">
          <div className="text-2xl">🧠</div>
          <div>
            <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-pink">
              MindAI
            </h1>
            <p className="text-xs text-gray-400">AI-powered Mindmap Generator</p>
          </div>
        </div>
      </div>

      {/* Main Content - Add top margin on desktop for header */}
      <div className="flex-1 flex flex-col md:flex-row gap-6 md:mt-20">
        {/* Left Column - Input Section */}
        <div className="w-full md:w-96 flex-shrink-0">
          {/* Mobile Header */}
          <div className="md:hidden mb-4 flex items-center gap-3 px-4 py-3 rounded-2xl glass">
            <div className="text-2xl">🧠</div>
            <div>
              <h1 className="text-xl font-bold">MindAI</h1>
              <p className="text-xs text-gray-400">AI Mindmap Generator</p>
            </div>
          </div>

          <InputSection
            onGenerate={handleGenerate}
            isLoading={state.isLoading}
            error={state.error}
          />
        </div>

        {/* Right Column - Mindmap Viewer */}
        <div className="flex-1 min-h-96 md:min-h-screen">
          {renderContent()}
        </div>
      </div>

      {/* Footer - Mobile only */}
      <div className="md:hidden mt-6 text-center text-xs text-gray-500 pb-4">
        <p>MindAI v1.0 • Powered by AI & React</p>
      </div>
    </div>
  );
}

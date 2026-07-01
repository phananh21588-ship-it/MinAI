/**
 * components/InputSection.tsx
 * Component ô nhập liệu văn bản thô và điều khiển tạo sơ đồ
 */

'use client';

import React, { useState } from 'react';
import {
  Wand2,
  Copy,
  Trash2,
  Zap,
  ChevronDown,
} from 'lucide-react';
import { AVAILABLE_MODELS, DEFAULT_MODEL, ModelOption } from '@/services/models';

interface InputSectionProps {
  onGenerate: (
    text: string,
    model?: string,
    tone?: 'technical' | 'casual' | 'formal'
  ) => Promise<void>;
  isLoading: boolean;
  error?: string;
}

export default function InputSection({
  onGenerate,
  isLoading,
  error,
}: InputSectionProps) {
  const [text, setText] = useState('');
  const [tone, setTone] = useState<'technical' | 'casual' | 'formal'>('formal');
  const [selectedModel, setSelectedModel] = useState(DEFAULT_MODEL);
  const [showModelDropdown, setShowModelDropdown] = useState(false);

  const handleGenerate = async () => {
    if (!text.trim()) {
      alert('Vui lòng nhập text để tạo sơ đồ');
      return;
    }
    await onGenerate(text, selectedModel, tone);
  };

  const handleClear = () => {
    if (text && confirm('Xóa toàn bộ nội dung?')) {
      setText('');
    }
  };

  const handlePaste = async () => {
    try {
      const clipboardText = await navigator.clipboard.readText();
      setText(clipboardText);
    } catch (err) {
      alert('Không thể đọc clipboard');
    }
  };

  const selectedModelObj = AVAILABLE_MODELS.find(m => m.id === selectedModel);
  const freeModels = AVAILABLE_MODELS.filter(m => m.free);
  const paidModels = AVAILABLE_MODELS.filter(m => !m.free);

  return (
    <div className="h-full flex flex-col gap-4 p-6 rounded-2xl glass">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Zap className="w-6 h-6 text-neon-cyan" />
        <h2 className="text-xl font-bold">Tạo Sơ đồ Tư duy</h2>
      </div>

      {/* Model Selection */}
      <div className="relative">
        <label className="block text-sm font-medium text-gray-300 mb-2">
          🤖 Model
        </label>
        <button
          onClick={() => setShowModelDropdown(!showModelDropdown)}
          className="w-full flex items-center justify-between px-4 py-3 rounded-lg bg-slate-800 border border-slate-700 text-white hover:border-neon-cyan/50 transition-smooth"
        >
          <span className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${selectedModelObj?.free ? 'bg-green-400' : 'bg-yellow-400'}`} />
            <span>{selectedModelObj?.name || 'Auto (Free)'}</span>
            <span className="text-xs text-gray-400">{selectedModelObj?.provider}</span>
          </span>
          <ChevronDown className={`w-4 h-4 transition-transform ${showModelDropdown ? 'rotate-180' : ''}`} />
        </button>

        {showModelDropdown && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setShowModelDropdown(false)} />
            <div className="absolute z-20 mt-1 w-full max-h-72 overflow-y-auto rounded-xl bg-slate-800 border border-slate-700 shadow-xl">
              <div className="p-2">
                <p className="text-xs text-gray-400 px-3 py-2 uppercase tracking-wider">Miễn phí</p>
                {freeModels.map(model => (
                  <button
                    key={model.id}
                    onClick={() => { setSelectedModel(model.id); setShowModelDropdown(false); }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-smooth ${
                      selectedModel === model.id ? 'bg-neon-cyan/20 text-neon-cyan' : 'text-gray-300 hover:bg-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                      <span className="font-medium">{model.name}</span>
                      <span className="text-xs text-gray-500">{model.provider}</span>
                    </div>
                  </button>
                ))}
                <div className="border-t border-slate-700 my-1" />
                <p className="text-xs text-gray-400 px-3 py-2 uppercase tracking-wider">Trả phí (nhỏ)</p>
                {paidModels.map(model => (
                  <button
                    key={model.id}
                    onClick={() => { setSelectedModel(model.id); setShowModelDropdown(false); }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-smooth ${
                      selectedModel === model.id ? 'bg-neon-cyan/20 text-neon-cyan' : 'text-gray-300 hover:bg-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-yellow-400" />
                      <span className="font-medium">{model.name}</span>
                      <span className="text-xs text-gray-500">{model.provider}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Tone Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          🎯 Phong cách
        </label>
        <div className="flex gap-2">
          {(['technical', 'casual', 'formal'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTone(t)}
              className={`px-4 py-2 rounded-lg transition-smooth ${
                tone === t
                  ? 'bg-neon-cyan text-slate-950 font-semibold'
                  : 'bg-slate-800 text-gray-300 hover:bg-slate-700'
              }`}
            >
              {t === 'technical'
                ? '🔧 Kỹ Thuật'
                : t === 'casual'
                  ? '💬 Thân Thiện'
                  : '📋 Chính Thức'}
            </button>
          ))}
        </div>
      </div>

      {/* Textarea */}
      <div className="flex-1 flex flex-col gap-2">
        <label className="block text-sm font-medium text-gray-300">
          Nhập văn bản thô
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Dán bài viết, ghi chú, hoặc ý tưởng của bạn ở đây... (tối thiểu 10 ký tự)"
          disabled={isLoading}
          className="flex-1 w-full p-4 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-gray-500 focus:outline-none focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/50 resize-none disabled:opacity-50 disabled:cursor-not-allowed transition-smooth"
        />
        <div className="text-xs text-gray-400">
          {text.length} ký tự
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-300 text-sm flex items-start gap-2">
          <span className="mt-0.5">⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={handlePaste}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-3 rounded-lg bg-slate-800 text-gray-300 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-smooth"
          title="Paste từ clipboard"
        >
          <Copy className="w-4 h-4" />
          <span className="hidden sm:inline">Paste</span>
        </button>

        <button
          onClick={handleClear}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-3 rounded-lg bg-slate-800 text-gray-300 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-smooth"
          title="Xóa toàn bộ nội dung"
        >
          <Trash2 className="w-4 h-4" />
          <span className="hidden sm:inline">Xóa</span>
        </button>

        <button
          onClick={handleGenerate}
          disabled={isLoading || !text.trim()}
          className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold transition-smooth ${
            isLoading
              ? 'bg-gray-600 cursor-not-allowed opacity-50'
              : 'bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-pink text-white hover:shadow-lg hover:shadow-neon-cyan/50'
          }`}
        >
          {isLoading ? (
            <>
              <div className="animate-spin-slow">
                <Wand2 className="w-5 h-5" />
              </div>
              <span>Đang xử lý...</span>
            </>
          ) : (
            <>
              <Wand2 className="w-5 h-5" />
              <span>Tạo Sơ đồ</span>
            </>
          )}
        </button>
      </div>

      <div className="text-xs text-gray-400 space-y-1">
        <p>💡 Mẹo: Nhập text từ 10 ký tự trở lên để được kết quả tốt nhất</p>
        <p>⏱️ Thời gian xử lý: 2-10 giây tùy model</p>
      </div>
    </div>
  );
}

'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Send, MessageCircle, ChevronDown } from 'lucide-react';
import { AVAILABLE_MODELS, DEFAULT_MODEL } from '@/services/models';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function ChatComponent() {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Toggle giữa Mindmap <-> Chat
  const toggleMode = () => {
    router.push('/');
  };

  // Model chọn cho chat
  const [selectedModel, setSelectedModel] = useState(DEFAULT_MODEL);
  const [showModelDropdown, setShowModelDropdown] = useState(false);
  const selectedModelObj = AVAILABLE_MODELS.find((m) => m.id === selectedModel);




  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage = { role: 'user' as const, content: inputText };
    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          model: selectedModel,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: data.message },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: `Lỗi: ${data.error}` },
        ]);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `Lỗi: ${errorMessage}` },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="glass m-4 rounded-2xl border border-white/10 p-4 flex items-center gap-3 shadow-md justify-between">
        <div className="flex items-center gap-2">
          <MessageCircle size={22} className="text-neon-cyan" />
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-pink">
            MindAI Chat
          </h1>
        </div>

        {/* 3 gạch ngang toggle */}

        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowModelDropdown(prev => !prev)}
              className="h-10 max-w-48 rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white/80 flex items-center gap-2 hover:border-neon-cyan/50 transition-smooth"
            >
              <span className={`w-2 h-2 rounded-full shrink-0 ${selectedModelObj?.free ? 'bg-green-400' : 'bg-yellow-400'}`} />
              <span className="truncate">{selectedModelObj?.name || 'Auto (Free)'}</span>
              <ChevronDown className={`w-4 h-4 shrink-0 transition-smooth ${showModelDropdown ? 'rotate-180' : ''}`} />
            </button>

            {showModelDropdown && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowModelDropdown(false)} />
                <div className="absolute right-0 z-20 mt-2 w-72 max-h-80 overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 p-2 shadow-xl">
                  {AVAILABLE_MODELS.map(model => (
                    <button
                      key={model.id}
                      type="button"
                      onClick={() => {
                        setSelectedModel(model.id);
                        setShowModelDropdown(false);
                      }}
                      className={`w-full rounded-lg px-3 py-2 text-left text-sm transition-smooth ${
                        selectedModel === model.id
                          ? 'bg-neon-cyan/20 text-neon-cyan'
                          : 'text-gray-300 hover:bg-slate-800'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${model.free ? 'bg-green-400' : 'bg-yellow-400'}`} />
                        <span className="truncate font-medium">{model.name}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={toggleMode}
            className="neon-glow transition-smooth w-10 h-10 rounded-xl border border-white/10 bg-white/5 flex flex-col items-center justify-center"
            aria-label="Chuyển sang Mindmap"
            title="Chuyển sang Mindmap"
          >
            <span className="block w-5 h-[2px] rounded bg-white/80 -translate-y-[5px]" />
            <span className="block w-5 h-[2px] rounded bg-white/80" />
            <span className="block w-5 h-[2px] rounded bg-white/80 translate-y-[5px]" />
          </button>
        </div>
      </div>


      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-white/50">
            <p>Bắt đầu cuộc trò chuyện...</p>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[90%] lg:max-w-md chat-bubble ${
                  msg.role === 'user' ? 'user rounded-br-none' : 'assistant rounded-bl-none'
                }`}
              >
                <p className="text-sm break-words whitespace-pre-wrap leading-relaxed">
                  {msg.content}
                </p>
              </div>
            </div>
          ))
        )}

        {isLoading && (
          <div className="flex justify-start">
            <div className="max-w-[90%] lg:max-w-md chat-bubble assistant rounded-bl-none">
              <p className="text-sm text-white/80">Đang gõ...</p>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4">
        <div className="chat-input px-3 py-2 rounded-2xl flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Nhập tin nhắn..."
            disabled={isLoading}
            className="flex-1 bg-transparent border-none outline-none text-white placeholder:text-white/40"
          />
          <button
            onClick={handleSendMessage}
            disabled={isLoading || !inputText.trim()}
            className="chat-send neon-glow disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

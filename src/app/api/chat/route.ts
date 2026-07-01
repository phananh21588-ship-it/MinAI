import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

// Mock API responses
const mockResponses = [
  "Đó là một ý tưởng tuyệt vời! Bạn có thể bắt đầu bằng cách học các khái niệm cơ bản.",
  "Tôi hiểu ý của bạn. Hãy để tôi giúp bạn phân tích điều này chi tiết hơn.",
  "Thú vị! Đây là một chủ đề quan trọng trong lĩnh vực này. Bạn có muốn biết thêm chi tiết không?",
  "Chính xác! Đó là một trong những điểm chính mà chúng ta cần xem xét.",
  "Tôi đồng ý hoàn toàn. Điều này có liên quan chặt chẽ đến nhiều khía cạnh phát triển."
];

async function callMockAPI(userMessage: string): Promise<string> {
  await new Promise(resolve => setTimeout(resolve, 1000));
  const randomIndex = Math.floor(Math.random() * mockResponses.length);
  return mockResponses[randomIndex];
}

export async function POST(request: NextRequest) {
  try {
    const { messages, model } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'messages phải là array' },
        { status: 400 }
      );
    }

    // Đọc OpenRouter API Key
    const apiKey = process.env.OPENROUTER_API_KEY || process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;
    const useMockAPI = !apiKey;

    let content: string;

    if (useMockAPI) {
      console.log('[MOCK API] Using mock responses for chat');
      const lastMessage = messages[messages.length - 1];
      content = await callMockAPI(lastMessage.content);
    } else {
      // Chuyển đổi format tin nhắn sang OpenAI-compatible format
      const openrouterMessages = messages.map((msg: any) => ({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content,
      }));

      // Gọi OpenRouter API với retry + fallback model
      const safeModel = typeof model === 'string' && model.trim() ? model.trim() : null;
      const models = [
        ...(safeModel ? [safeModel] : []),
        'openrouter/free',
        'openai/gpt-oss-120b:free',
        'openai/gpt-oss-20b:free',
        'qwen/qwen3-next-80b-a3b-instruct:free',
        'meta-llama/llama-3.3-70b-instruct:free',
      ];
      const maxRetries = 3;
      let response;
      let allFailed = true;

      for (const model of models) {
        for (let attempt = 0; attempt < maxRetries; attempt++) {
          try {
            response = await axios.post(
              'https://openrouter.ai/api/v1/chat/completions',
              {
                model: model,
                messages: openrouterMessages,
                temperature: 0.7,
                max_tokens: 2000,
              },
              {
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${apiKey}`,
                  'HTTP-Referer': 'http://localhost:3000',
                  'X-Title': 'MindAI',
                },
              }
            );
            allFailed = false;
            break;
          } catch (err: any) {
            const status = err?.response?.status;
            
            if (status === 429 && attempt < maxRetries - 1) {
              const waitTime = Math.pow(2, attempt + 1) * 2000;
              console.log(`[Rate Limited - ${model}] Đợi ${waitTime/1000}s rồi thử lại... (lần ${attempt + 2}/${maxRetries})`);
              await new Promise(resolve => setTimeout(resolve, waitTime));
            } else if (status === 404 || status === 400) {
              console.log(`[Model ${model} unavailable] Thử model khác...`);
              allFailed = false;
              break;
            } else if (status === 429 && attempt >= maxRetries - 1) {
              console.log(`[Rate Limited - ${model}] Đã hết retry, thử model khác...`);
              break;
            } else {
              console.error('OpenRouter API Error:', err?.response?.data || err.message);
              allFailed = false;
              break;
            }
          }
        }
        
        if (response) break;
      }

      if (allFailed && !response) {
        console.log('[FALLBACK] OpenRouter API failed, switching to Mock API');
        const lastMessage = messages[messages.length - 1];
        content = await callMockAPI(lastMessage.content);
      } else {
        content = response?.data?.choices?.[0]?.message?.content || '';
      }
    }

    return NextResponse.json({
      success: true,
      message: content,
    });
  } catch (error) {
    console.error('Chat API Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: errorMessage, success: false },
      { status: 500 }
    );
  }
}
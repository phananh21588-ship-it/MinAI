import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import { DEFAULT_MODEL } from '@/services/models';

interface GenerateMindmapRequest {
  text: string;
  tone?: 'technical' | 'casual' | 'formal';
  model?: string;
}

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

const SYSTEM_PROMPT = `Bạn là một chuyên gia phân tích thông tin và thiết kế sơ đồ tư duy chuyên nghiệp.

NHIỆM VỤ:
Phân tích văn bản người dùng cung cấp và tạo sơ đồ tư duy dạng Markdown đẹp, chi tiết, trực quan.

CẤU TRÚC MARKDOWN BẮT BUỘC:
# [Tiêu đề chính ngắn gọn]
## [Nhánh chính 1]
- [Ý chi tiết 1]
- [Ý chi tiết 2]
### [Nhánh phụ]
- [Chi tiết sâu hơn]

YÊU CẦU:
1. Cấu trúc tối thiểu 3 levels (#, ##, ###), tối đa 5 levels.
2. Mỗi nhánh chính có ít nhất 2-3 ý phụ.
3. Bao quát đầy đủ nội dung gốc.
4. Trả về chỉ Markdown, không có giải thích, không bọc code block.`;

const MOCK_MINDMAPS: Record<string, string> = {
  default: `# Text to Mindmap
## Tính năng chính
- Nhập text
- Tạo sơ đồ
- Xuất ảnh
## Công nghệ sử dụng
- React & Next.js
- Tailwind CSS
- Markmap
## Quy trình hoạt động
- User input
- API call
- Render diagram`,

  project: `# MindAI Project
## Frontend Stack
- React 19
- Next.js 15
- TypeScript
- Tailwind CSS
## Features
- Input Panel
- AI Processing
- Mindmap Display
- Export Options
## Backend
- OpenRouter API
- Next.js Routes
- Markdown Parser`,
};

async function callMockAPI(text: string): Promise<string> {
  await new Promise(resolve => setTimeout(resolve, 800));

  if (
    text.toLowerCase().includes('project') ||
    text.toLowerCase().includes('mindai')
  ) {
    return MOCK_MINDMAPS.project;
  }

  const words = text.trim().split(/\s+/).slice(0, 3);
  const title = words.join(' ');

  return `# ${title}
## Điểm chính
- Nội dung cần phân tích
- Các mục tiêu
- Kết quả mong đợi
## Cấu trúc chi tiết
- Phần 1: Khái niệm
- Phần 2: Ứng dụng
- Phần 3: Kết luận`;
}

async function callOpenRouterAPI(
  text: string,
  tone: 'technical' | 'casual' | 'formal' = 'formal',
  selectedModel?: string
): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY || process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;

  if (!apiKey) {
    return callMockAPI(text);
  }

  const models = selectedModel
    ? [selectedModel]
    : [
        DEFAULT_MODEL,
        'openai/gpt-oss-120b:free',
        'openai/gpt-oss-20b:free',
        'qwen/qwen3-next-80b-a3b-instruct:free',
        'meta-llama/llama-3.3-70b-instruct:free',
      ];
  const maxRetries = 3;

  for (const model of models) {
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const response = await axios.post(
          OPENROUTER_API_URL,
          {
            model,
            messages: [
              { role: 'system', content: SYSTEM_PROMPT },
              {
                role: 'user',
                content: `Tạo sơ đồ tư duy từ text này (Tone: ${tone}):\n\n${text}`,
              },
            ],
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

        const content = response.data.choices?.[0]?.message?.content || '';
        return content
          .replace(/```markdown\n?/g, '')
          .replace(/```\n?/g, '')
          .trim();
      } catch (error: any) {
        const status = error?.response?.status;

        if (status === 429 && attempt < maxRetries - 1) {
          const waitTime = Math.pow(2, attempt + 1) * 2000;
          await new Promise(resolve => setTimeout(resolve, waitTime));
          continue;
        }

        if (status === 404 || status === 400 || status === 429) {
          break;
        }

        console.error('OpenRouter API Error:', error?.response?.data || error.message);
        break;
      }
    }
  }

  return callMockAPI(text);
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as GenerateMindmapRequest;
    const text = body.text?.trim();

    if (!text) {
      return NextResponse.json(
        { success: false, error: 'Vui lòng nhập text để tạo sơ đồ' },
        { status: 400 }
      );
    }

    if (text.length < 10) {
      return NextResponse.json(
        { success: false, error: 'Text phải có ít nhất 10 ký tự' },
        { status: 400 }
      );
    }

    const markdown = await callOpenRouterAPI(
      text,
      body.tone || 'formal',
      body.model || DEFAULT_MODEL
    );

    return NextResponse.json({ success: true, markdown });
  } catch (error) {
    console.error('Mindmap API Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}

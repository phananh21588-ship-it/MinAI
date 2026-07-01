/**
 * services/ai.ts
 * AI Service Layer - Xử lý gọi OpenRouter API để lấy Markdown mindmap từ text thô
 * 
 * Chức năng chính:
 * - Gọi OpenRouter API (OpenAI-compatible, nhiều model) hoặc sử dụng Mock API
 * - Gửi System Prompt yêu cầu return CHỈ Markdown format
 * - Parse response thành chuỗi Markdown chuẩn
 */

import axios from 'axios';
import { DEFAULT_MODEL } from './models';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

interface GenerateMindmapRequest {
  text: string;
  tone?: 'technical' | 'casual' | 'formal';
  maxDepth?: number;
  model?: string;
}

interface GenerateMindmapResponse {
  markdown: string;
  success: boolean;
  error?: string;
}

// ============================================================================
// CONFIGURATION
// ============================================================================

const OPENROUTER_API_KEY = '';
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const USE_MOCK_API = !OPENROUTER_API_KEY;

// System prompt cho AI - Yêu cầu tạo mindmap đẹp, chi tiết
const SYSTEM_PROMPT = `Bạn là một chuyên gia phân tích thông tin và thiết kế sơ đồ tư duy chuyên nghiệp.

NHIỆM VỤ:
Phân tích văn bản người dùng cung cấp và tạo sơ đồ tư duy dạng Markdown ĐẸP, CHI TIẾT, TRỰC QUAN.

CẤU TRÚC MARKDOWN BẮT BUỘC:
# [Tiêu đề chính - ngắn gọn, súc tích]
## [Nhánh chính 1 - khái niệm quan trọng nhất]
- [Ý chi tiết 1]
- [Ý chi tiết 2]
### [Nhánh phụ - mở rộng]
- [Chi tiết sâu hơn]
## [Nhánh chính 2]
- [Ý chi tiết]
### [Nhánh phụ]

YÊU CẦU CHẤT LƯỢNG:
1. Cấu trúc sâu: tối thiểu 3 levels (# → ## → ###), tối đa 5 levels
2. Cân đối: mỗi nhánh chính có ít nhất 2-3 nhánh phụ
3. Chi tiết: mỗi node lá (bullet point) phải là một ý HOÀN CHỈNH, có thông tin cụ thể
4. Trực quan: thêm emoji phù hợp vào mỗi heading và bullet point 🎯💡🚀⭐🔥📌💎🔑📊⚡✅❌🔄📈🎨
5. Độ phủ: bao quát ĐẦY ĐỦ nội dung gốc, không bỏ sót ý chính
6. Logic: sắp xếp theo thứ tự ưu tiên (quan trọng nhất lên trước)

VÍ DỤ CHUẨN:
# 🚀 Khởi nghiệp Công nghệ
## 💡 Ý tưởng & Tầm nhìn
- 🎯 Xác định vấn đề cần giải quyết trong thị trường mục tiêu
- 🔍 Nghiên cứu đối thủ cạnh tranh và điểm khác biệt
### 📊 Phân tích thị trường
- 📈 Quy mô thị trường: ước tính doanh thu tiềm năng
- 👥 Đối tượng khách hàng: phân khúc và hành vi
## ⚡ Phát triển Sản phẩm
- 🛠️ Xây dựng MVP (Minimum Viable Product) trong 3 tháng
- 🔄 Áp dụng phương pháp Agile để liên tục cải tiến
- ✅ Kiểm thử với người dùng thực tế từ giai đoạn đầu

QUAN TRỌNG: 
- Trả về CHỈ mã Markdown, tuyệt đối KHÔNG có lời giải thích nào khác
- Không thêm markdown code block (không \`\`\` markdown)
- Hãy tạo sơ đồ thật CHI TIẾT và ĐẸP MẮT với nhiều emoji`;

// ============================================================================
 // MOCK DATA - Dùng khi không cấu hình OpenRouter key
// ============================================================================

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

  // ============================================================================
  // REAL API CALL - Gọi OpenRouter API (OpenAI-compatible)
// ============================================================================

async function callOpenRouterAPI(
  text: string,
  tone: 'technical' | 'casual' | 'formal' = 'formal',
  selectedModel?: string
): Promise<string> {
  // Nếu người dùng chọn model cụ thể thì chỉ dùng model đó
  const models = selectedModel
    ? [selectedModel]
    : [
        'openrouter/free',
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
            model: model,
            messages: [
              {
                role: 'system',
                content: SYSTEM_PROMPT,
              },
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
              'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
              'HTTP-Referer': 'http://localhost:3000',
              'X-Title': 'MindAI',
            },
          }
        );

        const content = response.data.choices?.[0]?.message?.content || '';
        
        if (content.includes('```markdown')) {
          return content
            .replace(/```markdown\n?/g, '')
            .replace(/```\n?/g, '')
            .trim();
        }

        return content.trim();
      } catch (error: any) {
        const status = error?.response?.status;
        const errData = error?.response?.data;
        
        if (status === 429 && attempt < maxRetries - 1) {
          const waitTime = Math.pow(2, attempt + 1) * 2000;
          console.log(`[Rate Limited - ${model}] Đợi ${waitTime/1000}s rồi thử lại... (lần ${attempt + 2}/${maxRetries})`);
          await new Promise(resolve => setTimeout(resolve, waitTime));
          continue;
        }
        
        if (status === 404 || status === 400) {
          console.log(`[Model ${model} unavailable] Thử model khác...`);
          break;
        }
        
        console.error('OpenRouter API Error:', errData || error.message);
        break;
      }
    }
  }

  console.log('[FALLBACK] OpenRouter API failed, switching to Mock API');
  return callMockAPI(text);
}

// ============================================================================
 // MOCK API - Dùng khi không cấu hình OpenRouter key
// ============================================================================

async function callMockAPI(text: string): Promise<string> {
  await new Promise(resolve => setTimeout(resolve, 1500));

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

// ============================================================================
// PUBLIC FUNCTION - Main entry point
// ============================================================================

export async function generateMindmap(
  request: GenerateMindmapRequest
): Promise<GenerateMindmapResponse> {
  try {
    const trimmedText = request.text.trim();
    if (!trimmedText) {
      return {
        markdown: '',
        success: false,
        error: 'Vui lòng nhập text để tạo sơ đồ',
      };
    }

    if (trimmedText.length < 10) {
      return {
        markdown: '',
        success: false,
        error: 'Text phải có ít nhất 10 ký tự',
      };
    }

    const response = await fetch('/api/mindmap', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...request,
        text: trimmedText,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      return {
        markdown: '',
        success: false,
        error: data.error || 'Không thể tạo sơ đồ',
      };
    }

    return {
      markdown: data.markdown || '',
      success: true,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Generate Mindmap Error:', errorMessage);

    return {
      markdown: '',
      success: false,
      error: errorMessage,
    };
  }
}

export function validateMarkdownFormat(markdown: string): boolean {
  const trimmed = markdown.trim();
  if (!trimmed.startsWith('#')) return false;
  if (trimmed.split('\n').length < 2) return false;
  return true;
}

export function cleanMarkdown(markdown: string): string {
  return markdown
    .trim()
    .split('\n')
    .filter(line => line.trim())
    .join('\n');
}

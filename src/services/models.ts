/**
 * services/models.ts
 * Danh sách model OpenRouter cho người dùng chọn
 */

export interface ModelOption {
  id: string;
  name: string;
  provider: string;
  free: boolean;
}

export const AVAILABLE_MODELS: ModelOption[] = [
  // =======================================
  // 🆓 MIỄN PHÍ
  // =======================================
  { id: 'openrouter/free', name: '🤖 Auto (Free - Tự động chọn)', provider: 'OpenRouter', free: true },
  { id: 'openai/gpt-oss-120b:free', name: 'GPT-OSS 120B (Free)', provider: 'OpenAI', free: true },
  { id: 'openai/gpt-oss-20b:free', name: 'GPT-OSS 20B (Free)', provider: 'OpenAI', free: true },
  { id: 'qwen/qwen3-next-80b-a3b-instruct:free', name: 'Qwen3 Next 80B (Free)', provider: 'Qwen', free: true },
  { id: 'qwen/qwen3-coder:free', name: 'Qwen3 Coder 480B (Free)', provider: 'Qwen', free: true },
  { id: 'meta-llama/llama-3.3-70b-instruct:free', name: 'Llama 3.3 70B (Free)', provider: 'Meta', free: true },
  { id: 'meta-llama/llama-3.2-3b-instruct:free', name: 'Llama 3.2 3B (Free)', provider: 'Meta', free: true },
  { id: 'google/gemma-4-31b-it:free', name: 'Gemma 4 31B (Free)', provider: 'Google', free: true },
  { id: 'google/gemma-4-26b-a4b-it:free', name: 'Gemma 4 26B (Free)', provider: 'Google', free: true },
  { id: 'moonshotai/kimi-k2.6:free', name: 'Kimi K2.6 (Free)', provider: 'MoonshotAI', free: true },
  { id: 'nvidia/nemotron-3-super-120b-a12b:free', name: 'Nemotron 3 Super 120B (Free)', provider: 'NVIDIA', free: true },
  { id: 'nvidia/nemotron-nano-9b-v2:free', name: 'Nemotron Nano 9B (Free)', provider: 'NVIDIA', free: true },
  { id: 'qwen/qwen3-235b-a22b-thinking-2507', name: 'Qwen3 235B Thinking Rất rẻ', provider: 'Qwen', free: false },

  // =======================================
  // 🔥 CAO CẤP NHẤT - TOP TIER
  // =======================================
  // OpenAI
  { id: 'openai/gpt-5.5', name: '👑 GPT-5.5 (Mạnh nhất OpenAI)', provider: 'OpenAI', free: false },
  { id: 'openai/gpt-5.5-pro', name: '👑 GPT-5.5 Pro (Cao cấp nhất)', provider: 'OpenAI', free: false },
  { id: 'openai/gpt-5.4', name: 'GPT-5.4', provider: 'OpenAI', free: false },
  { id: 'openai/gpt-5.4-pro', name: 'GPT-5.4 Pro', provider: 'OpenAI', free: false },
  { id: 'openai/o3-pro', name: '🧠 o3 Pro (Suy luận sâu)', provider: 'OpenAI', free: false },
  { id: 'openai/o3', name: '🧠 o3 (Suy luận)', provider: 'OpenAI', free: false },
  { id: 'openai/o4-mini', name: '🧠 o4 Mini (Suy luận nhanh)', provider: 'OpenAI', free: false },
  { id: 'openai/gpt-5.4-mini', name: 'GPT-5.4 Mini', provider: 'OpenAI', free: false },
  { id: 'openai/gpt-5.4-nano', name: 'GPT-5.4 Nano (Siêu rẻ)', provider: 'OpenAI', free: false },
  { id: 'openai/gpt-5.3-codex', name: '💻 GPT-5.3 Codex (Code)', provider: 'OpenAI', free: false },

  // Anthropic (Claude)
  { id: 'anthropic/claude-opus-4.8', name: '👑 Claude Opus 4.8 (Mạnh nhất Claude)', provider: 'Anthropic', free: false },
  { id: 'anthropic/claude-sonnet-4.6', name: '👑 Claude Sonnet 4.6', provider: 'Anthropic', free: false },
  { id: 'anthropic/claude-haiku-4.5', name: 'Claude Haiku 4.5 (Nhanh)', provider: 'Anthropic', free: false },

  // Google Gemini
  { id: 'google/gemini-3.5-flash', name: 'Gemini 3.5 Flash', provider: 'Google', free: false },
  { id: 'google/gemini-3.1-pro-preview', name: '👑 Gemini 3.1 Pro Preview', provider: 'Google', free: false },
  { id: 'google/gemini-2.5-pro', name: 'Gemini 2.5 Pro', provider: 'Google', free: false },
  { id: 'google/gemini-2.5-flash', name: 'Gemini 2.5 Flash', provider: 'Google', free: false },
  { id: 'google/gemini-3.1-flash-lite', name: 'Gemini 3.1 Flash Lite (Rẻ)', provider: 'Google', free: false },
  { id: 'google/gemini-2.5-flash-lite', name: 'Gemini 2.5 Flash Lite (Rẻ)', provider: 'Google', free: false },

  // DeepSeek
  { id: 'deepseek/deepseek-v4-pro', name: '👑 DeepSeek V4 Pro (Rất rẻ, mạnh)', provider: 'DeepSeek', free: false },
  { id: 'deepseek/deepseek-v4-flash', name: 'DeepSeek V4 Flash (Siêu rẻ)', provider: 'DeepSeek', free: false },
  { id: 'deepseek/deepseek-r1-0528', name: '🧠 DeepSeek R1 (Suy luận)', provider: 'DeepSeek', free: false },
  { id: 'deepseek/deepseek-chat-v3.1', name: 'DeepSeek V3.1', provider: 'DeepSeek', free: false },

  // xAI (Grok)
  { id: 'x-ai/grok-4.20', name: '👑 Grok 4.20 (Mạnh nhất xAI)', provider: 'xAI', free: false },
  { id: 'x-ai/grok-4.3', name: 'Grok 4.3', provider: 'xAI', free: false },
  { id: 'x-ai/grok-build-0.1', name: '💻 Grok Build (Code)', provider: 'xAI', free: false },

  // Qwen
  { id: 'qwen/qwen3.6-max-preview', name: '👑 Qwen3.6 Max Preview', provider: 'Qwen', free: false },
  { id: 'qwen/qwen3-max-thinking', name: '🧠 Qwen3 Max Thinking', provider: 'Qwen', free: false },
  { id: 'qwen/qwen3.6-plus', name: 'Qwen3.6 Plus', provider: 'Qwen', free: false },
  { id: 'qwen/qwen3.5-plus', name: 'Qwen3.5 Plus', provider: 'Qwen', free: false },
  { id: 'qwen/qwen3-coder-plus', name: '💻 Qwen3 Coder Plus', provider: 'Qwen', free: false },
  { id: 'qwen/qwen3-coder-flash', name: '💻 Qwen3 Coder Flash (Rẻ)', provider: 'Qwen', free: false },

  // Meta (Llama)
  { id: 'meta-llama/llama-4-maverick', name: 'Llama 4 Maverick', provider: 'Meta', free: false },
  { id: 'meta-llama/llama-4-scout', name: 'Llama 4 Scout', provider: 'Meta', free: false },

  // Mistral
  { id: 'mistralai/mistral-large-2512', name: '👑 Mistral Large 3', provider: 'Mistral', free: false },
  { id: 'mistralai/mistral-small-3.2-24b-instruct', name: 'Mistral Small 3.2', provider: 'Mistral', free: false },

  // Amazon
  { id: 'amazon/nova-premier-v1', name: 'Amazon Nova Premier', provider: 'Amazon', free: false },
  { id: 'amazon/nova-pro-v1', name: 'Amazon Nova Pro', provider: 'Amazon', free: false },

  // ByteDance
  { id: 'bytedance-seed/seed-2.0-mini', name: 'ByteDance Seed 2.0 Mini', provider: 'ByteDance', free: false },

  // Microsoft
  { id: 'microsoft/phi-4-mini-instruct', name: 'Phi 4 Mini (Siêu rẻ)', provider: 'Microsoft', free: false },

  // Cohere
  { id: 'cohere/command-a', name: 'Cohere Command A', provider: 'Cohere', free: false },
  { id: 'cohere/command-r-plus-08-2024', name: 'Cohere Command R+', provider: 'Cohere', free: false },
];

export const DEFAULT_MODEL = 'openrouter/free';
const OLLAMA_BASE_URL = (import.meta.env.VITE_OLLAMA_BASE_URL || 'http://localhost:11434').replace(/\/$/, '');
const OLLAMA_MODEL = import.meta.env.VITE_OLLAMA_MODEL || 'llama3.2:1b';
const MEMORY_STORAGE_KEY = 'ai-chatbot-memory';
const SESSION_STORAGE_KEY = 'ai-chatbot-session';

const createRequestError = (message, options = {}) => {
  const error = new Error(message);
  error.status = options.status ?? null;
  error.isNetworkError = options.isNetworkError ?? false;
  return error;
};

const readStoredJson = (key, fallbackValue) => {
  try {
    const rawValue = window.localStorage.getItem(key);
    return rawValue ? JSON.parse(rawValue) : fallbackValue;
  } catch {
    return fallbackValue;
  }
};

const writeStoredJson = (key, value) => {
  window.localStorage.setItem(key, JSON.stringify(value));
};

const getSessionMessages = () => readStoredJson(SESSION_STORAGE_KEY, []);
const getMemoryMessages = () => readStoredJson(MEMORY_STORAGE_KEY, []);

const saveConversationTurn = (role, content) => {
  const timestamp = new Date().toISOString();
  const entry = { role, content, timestamp };

  writeStoredJson(SESSION_STORAGE_KEY, [...getSessionMessages(), entry].slice(-20));
  writeStoredJson(MEMORY_STORAGE_KEY, [...getMemoryMessages(), entry].slice(-50));
};

const buildOllamaMessages = (message) => {
  const recentMessages = getSessionMessages().slice(-12).map((entry) => ({
    role: entry.role === 'assistant' ? 'assistant' : 'user',
    content: entry.content,
  }));

  return [
    {
      role: 'system',
      content: 'You are a helpful, concise AI assistant for a college minor project demo. Keep answers clear and friendly.',
    },
    ...recentMessages,
    {
      role: 'user',
      content: message,
    },
  ];
};

export const authSendOtp = async (email) => ({
  status: 'disabled',
  email,
});

export const authVerifyOtp = async (email) => ({
  status: 'disabled',
  email,
  userId: 'guest-user',
});

export const authLogout = async () => ({
  status: 'logged_out',
});

export const authGetMe = async () => ({
  logged_in: true,
  email: 'Guest User',
  userId: 'guest-user',
});

export const chatSend = async (message) => {
  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        stream: false,
        messages: buildOllamaMessages(message),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      const apiMessage =
        data.error ||
        `Ollama request failed. Make sure model "${OLLAMA_MODEL}" is available locally.`;
      throw createRequestError(apiMessage, {
        status: response.status,
        isNetworkError: false,
      });
    }

    const reply = data.message?.content?.trim() || 'No response received';

    saveConversationTurn('user', message);
    saveConversationTurn('assistant', reply);

    return { reply, message: reply };
  } catch (error) {
    if (error instanceof Error && 'status' in error) {
      throw error;
    }

    throw createRequestError(
      `Ollama server se connect nahi ho paya. Pehle Ollama install/run karo aur model "${OLLAMA_MODEL}" pull karo.`,
      {
        isNetworkError: true,
      }
    );
  }
};

export const clearChat = async (type = 'all') => {
  window.localStorage.removeItem(SESSION_STORAGE_KEY);

  if (type === 'all') {
    window.localStorage.removeItem(MEMORY_STORAGE_KEY);
    return { status: 'All memory cleared' };
  }

  return { status: 'Session cleared' };
};

export const clearMemory = async () => {
  window.localStorage.removeItem(MEMORY_STORAGE_KEY);
  return { status: 'Memory cleared' };
};

export const getMemory = async () => ({
  memory: getMemoryMessages(),
});

export const isNetworkError = (error) => error?.isNetworkError === true;

export const getErrorStatus = (error) => error?.status ?? null;

export const formatErrorMessage = (error) => {
  if (isNetworkError(error)) {
    return 'Network error. Please check your connection and try again.';
  }

  return error?.message || 'An unexpected error occurred';
};

const apiClient = {
  provider: 'ollama',
  baseUrl: OLLAMA_BASE_URL,
  model: OLLAMA_MODEL,
};

export default apiClient;

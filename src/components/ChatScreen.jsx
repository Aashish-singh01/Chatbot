import { useState, useContext, useEffect, useRef } from "react";
import AuthContext from "../context/AuthContext";
import { chatSend, clearChat, clearMemory, getMemory } from "../api/api.js";
import MemoryPanel from "./MemoryPanel";

const THEME_STORAGE_KEY = "ai-chatbot-theme";

const defaultBotMessage = "Hello, How can i Help you?";

const formatTime = (isoString) => {
  try {
    return new Date(isoString).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
};

const BotIcon = ({ className = "h-5 w-5" }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <path
      fill="currentColor"
      d="M11 2h2v2h3a3 3 0 0 1 3 3v3h1a1 1 0 1 1 0 2h-1v4a3 3 0 0 1-3 3h-2.2l-1.1 2.2a.8.8 0 0 1-1.4 0L9.2 19H7a3 3 0 0 1-3-3v-4H3a1 1 0 1 1 0-2h1V7a3 3 0 0 1 3-3h3V2Zm5 7H8v5a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V9Zm-8 1.2a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Zm4 0a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Zm4 0a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z"
    />
  </svg>
);

const SparkleIcon = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <path
      fill="currentColor"
      d="m12 3 1.3 3.7L17 8l-3.7 1.3L12 13l-1.3-3.7L7 8l3.7-1.3L12 3Zm6 7 .8 2.2L21 13l-2.2.8L18 16l-.8-2.2L15 13l2.2-.8L18 10ZM6 14l1.1 3.1L10 18l-2.9.9L6 22l-1.1-3.1L2 18l2.9-.9L6 14Z"
    />
  </svg>
);

const MoonIcon = ({ className = "h-5 w-5" }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <path
      fill="currentColor"
      d="M14.6 2.7a1 1 0 0 1 .9 1.5 8 8 0 1 0 4.3 10.9 1 1 0 0 1 1.8.8A10 10 0 1 1 14.2 2.8a1 1 0 0 1 .4-.1Z"
    />
  </svg>
);

const SendIcon = ({ className = "h-5 w-5" }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <path
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="m21 3-8.5 18-2.1-7.4L3 11l18-8Z"
    />
  </svg>
);

const ChatScreen = () => {
  const { email } = useContext(AuthContext);
  const [messages, setMessages] = useState([
    {
      type: "bot",
      content: defaultBotMessage,
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showMemory, setShowMemory] = useState(false);
  const [memory, setMemory] = useState([]);
  const [memoryLoading, setMemoryLoading] = useState(false);
  const [theme, setTheme] = useState(() => {
    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (storedTheme === "light" || storedTheme === "dark") {
      return storedTheme;
    }

    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const handleSendMessage = async (forcedMessage) => {
    const nextMessage = (forcedMessage ?? input).trim();
    if (!nextMessage) return;

    setInput("");
    setError("");
    const now = new Date().toISOString();
    setMessages((prev) => [
      ...prev,
      { type: "user", content: nextMessage, timestamp: now },
      { type: "bot", content: "typing", isTyping: true, timestamp: now },
    ]);
    setLoading(true);

    try {
      const response = await chatSend(nextMessage);
      setMessages((prev) => [
        ...prev.slice(0, -1),
        {
          type: "bot",
          content: response.message || response.reply || "No response received",
          isTyping: false,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setError(err.message || "Failed to send message");
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleClearChat = async () => {
    if (!window.confirm("Clear this chat?")) return;

    try {
      await clearChat("session");
      setMessages([
        {
          type: "bot",
          content: defaultBotMessage,
          timestamp: new Date().toISOString(),
        },
      ]);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to clear chat");
    }
  };

  const handleViewMemory = async () => {
    setShowMemory(true);
    setMemoryLoading(true);

    try {
      const data = await getMemory();
      setMemory(data.memory || []);
    } catch (err) {
      setError(err.message || "Failed to fetch memory");
    } finally {
      setMemoryLoading(false);
    }
  };

  const handleClearMemory = async () => {
    try {
      await clearMemory();
      setMemory([]);
    } catch (err) {
      setError(err.message || "Failed to clear memory");
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f7f9] px-4 py-5 text-[#1f2937] transition-colors duration-300 sm:px-7 sm:py-8 dark:bg-[#120f17] dark:text-[#f5edf7]">
      <div className="mx-auto flex min-h-[calc(100vh-2.5rem)] w-full max-w-247.5 flex-col overflow-hidden rounded-[30px] bg-white px-6 py-5 shadow-[0_16px_45px_rgba(15,23,42,0.06)] sm:px-10 sm:py-6 dark:bg-[#1a1a1f] dark:shadow-[0_20px_60px_rgba(0,0,0,0.32)]">
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#e8e8ee] pb-5 dark:border-white/10">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#6f4ef6] text-white shadow-[0_10px_24px_rgba(111,78,246,0.28)]">
              <BotIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-xl font-semibold tracking-[-0.02em] text-[#111827] dark:text-[#f5edf7]">
                Intelligent Chat
              </div>
              {email && (
                <div className="truncate text-xs text-[#9ca3af] dark:text-[#b8a9bd]">
                  {email}
                </div>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            <button
              type="button"
              className="hidden rounded-full cursor-pointer border border-[#e7e7f0] px-3 py-1.5 text-xs font-medium text-[#8b5cf6] transition hover:bg-[#faf7ff] sm:inline-flex dark:border-white/10 dark:text-[#cabdff] dark:hover:bg-[#282131]"
              onClick={handleViewMemory}
              title="Open memory"
            >
              Memory
            </button>
            <button
              type="button"
              className="hidden rounded-full border  cursor-pointer border-[#e7e7f0] px-3 py-1.5 text-xs font-medium text-[#9ca3af] transition hover:bg-[#f9fafb] sm:inline-flex dark:border-white/10 dark:text-[#b8a9bd] dark:hover:bg-[#282131]"
              onClick={handleClearChat}
              title="Clear chat"
            >
              Clear
            </button>
            <div className="hidden items-center gap-1.5 text-sm font-semibold text-[#6f4ef6] sm:flex dark:text-[#cabdff]">
              <SparkleIcon className="h-4 w-4" />
              <span>AI Powered</span>
            </div>
            <button
              type="button"
              className="flex h-10 w-10 items-center   cursor-pointer justify-center rounded-full bg-[#eef0ff] text-[#6f4ef6] transition hover:bg-[#e6e9ff] dark:bg-[#282131] dark:text-[#cabdff] dark:hover:bg-[#362e42]"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              title="Toggle theme"
            >
              <MoonIcon className="h-5 w-5" />
            </button>
          </div>
        </header>

        {error && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-[#4a2024]/90 dark:text-[#ffc1b9]">
            <span className="min-w-0 wrap-break-word">{error}</span>
            <button
              type="button"
              className="shrink-0 text-2xl leading-none"
              onClick={() => setError("")}
              aria-label="Dismiss error"
            >
              x
            </button>
          </div>
        )}

        <main className="flex flex-1 flex-col overflow-hidden pt-6">
          <div className="mx-auto flex w-full max-w-205 flex-1 flex-col gap-4 overflow-y-auto pb-6">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.type === "bot" ? (
                  <div className="max-w-105 rounded-[18px] border border-[#ececf2] bg-white px-5 py-4 shadow-[0_10px_24px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-[#221d2a]/95">
                    <div className="mb-1.5 flex items-start justify-between gap-4">
                      <div className="flex items-center gap-2.5">
                        <div className="text-[#6f4ef6]">
                          <BotIcon className="h-4 w-4" />
                        </div>
                        <div className="text-sm font-semibold text-[#374151] dark:text-[#f5edf7]">
                          AI Assistant
                        </div>
                      </div>
                      <div className="shrink-0 pt-0.5 text-xs text-[#9ca3af] dark:text-[#b8a9bd]">
                        {formatTime(msg.timestamp)}
                      </div>
                    </div>
                    <div className="whitespace-pre-wrap pl-6 text-[15px] leading-7 text-[#4b5563] dark:text-[#f5edf7]">
                      {msg.isTyping ? (
                        <span className="inline-flex gap-1.5">
                          <span className="typing-dot h-1.5 w-1.5 rounded-full bg-[#9ca3af] dark:bg-[#b8a9bd]" />
                          <span className="typing-dot h-1.5 w-1.5 rounded-full bg-[#9ca3af] dark:bg-[#b8a9bd]" />
                          <span className="typing-dot h-1.5 w-1.5 rounded-full bg-[#9ca3af] dark:bg-[#b8a9bd]" />
                        </span>
                      ) : (
                        msg.content
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex max-w-130 flex-col items-end">
                    <div className="max-w-full rounded-[18px] bg-[#6f4ef6] px-4 py-3 text-sm leading-7 text-white shadow-[0_10px_24px_rgba(111,78,246,0.24)] sm:px-5 sm:text-[15px] dark:bg-[#7f77dd]">
                      {msg.content}
                    </div>
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </main>

        <footer className="shrink-0 pt-3">
          <div className="mx-auto flex w-full max-w-205 items-center gap-3 border-t border-[#ececf2] pt-4 dark:border-white/10">
            <div className="flex flex-1 items-end rounded-full border border-[#d9dce7] bg-white px-5 py-3 shadow-[0_6px_18px_rgba(15,23,42,0.04)] dark:border-white/10 dark:bg-[#19151f]/95">
              <textarea
                className="max-h-40 min-h-6.5 flex-1 resize-none border-none bg-transparent text-[15px] leading-6 text-[#374151] outline-none placeholder:text-[#9ca3af] dark:text-[#f5edf7]"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type Your Message..."
                rows={1}
                disabled={loading}
              />
            </div>
            <button
              type="button"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#e5e7eb] bg-white text-[#374151] shadow-[0_8px_18px_rgba(15,23,42,0.08)] transition hover:-translate-y-px hover:text-[#6f4ef6] cursor-pointer disabled:opacity-45 dark:border-white/10 dark:bg-[#221d2a] dark:text-[#f5edf7]"
              onClick={() => handleSendMessage()}
              disabled={loading || !input.trim()}
              title="Send"
            >
              <SendIcon className="h-4 w-4" />
            </button>
          </div>
        </footer>
      </div>

      <MemoryPanel
        isOpen={showMemory}
        onClose={() => setShowMemory(false)}
        memory={memory}
        onClear={handleClearMemory}
        loading={memoryLoading}
      />
    </div>
  );
};

export default ChatScreen;

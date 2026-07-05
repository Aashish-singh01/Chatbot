import { useState } from "react";

const MemoryPanel = ({
  isOpen,
  onClose,
  memory = [],
  onClear,
  loading = false,
}) => {
  const [showConfirm, setShowConfirm] = useState(false);

  const handleClearClick = () => {
    setShowConfirm(true);
  };

  const handleConfirmClear = () => {
    setShowConfirm(false);
    onClear();
  };

  const handleCancelClear = () => {
    setShowConfirm(false);
  };

  const formatDate = (isoString) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return isoString || "Unknown";
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-20 flex items-end justify-center bg-[#120c16]/40 p-0 backdrop-blur-sm sm:items-center sm:p-5"
        onClick={onClose}
      >
        <div
          className="flex max-h-[85vh] w-full flex-col overflow-hidden rounded-t-3xl border border-black/10 bg-white/95 shadow-[0_18px_50px_rgba(84,51,90,0.08)] sm:max-h-[76vh] sm:max-w-lg sm:rounded-[22px] dark:border-white/10 dark:bg-[#1c1724]/95"
          onClick={(e) => e.stopPropagation()}
        >
          <header className="flex items-center justify-between border-b border-black/10 px-5 py-4 dark:border-white/10">
            <span className="text-sm font-semibold text-[#251a26] dark:text-[#f5edf7]">
              Conversation Memory
            </span>
            <button
              type="button"
              className="text-xl leading-none text-[#776b78] transition hover:text-[#251a26] dark:text-[#b8a9bd] dark:hover:text-[#f5edf7]"
              onClick={onClose}
              aria-label="Close memory panel"
            >
              ✕
            </button>
          </header>

          <div className="flex-1 overflow-y-auto px-5 py-4">
            {loading ? (
              <div className="py-8 text-center text-sm text-[#776b78] dark:text-[#b8a9bd]">
                Loading memory...
              </div>
            ) : memory.length === 0 ? (
              <div className="py-8 text-center text-sm text-[#776b78] dark:text-[#b8a9bd]">
                No conversation history yet
              </div>
            ) : (
              <div className="space-y-4">
                {memory.map((item, index) => (
                  <div
                    key={index}
                    className="border-b border-black/10 pb-4 last:border-b-0 dark:border-white/10"
                  >
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="text-[11px] font-semibold tracking-wider text-[#251a26] uppercase dark:text-[#f5edf7]">
                        {item.role?.toUpperCase() || "UNKNOWN"}
                      </span>
                      <span className="shrink-0 text-xs text-[#776b78] dark:text-[#b8a9bd]">
                        {formatDate(item.timestamp)}
                      </span>
                    </div>
                    <p className="wrap-break-word text-sm leading-6 text-[#251a26] dark:text-[#f5edf7]">
                      {item.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <footer className="border-t border-black/10 px-5 py-4 dark:border-white/10">
            <button
              type="button"
              className="w-full rounded-2xl bg-[#5347b8] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-[#f0ede8] disabled:text-[#6b6b68] disabled:opacity-60 dark:bg-[#7f77dd] dark:disabled:bg-[#2e2e2c] dark:disabled:text-[#8a8a86]"
              onClick={handleClearClick}
              disabled={loading || memory.length === 0}
            >
              Clear All Memory
            </button>
          </footer>
        </div>
      </div>

      {showConfirm && (
        <div
          className="fixed inset-0 z-1001 flex items-center justify-center bg-black/50 p-4"
          onClick={handleCancelClear}
        >
          <div
            className="w-full max-w-xs rounded-2xl border border-black/10 bg-white p-6 shadow-xl dark:border-white/10 dark:bg-[#252523]"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-base font-semibold text-[#251a26] dark:text-[#f5edf7]">
              Clear All Memory?
            </h2>
            <p className="mt-2 text-sm text-[#776b78] dark:text-[#b8a9bd]">
              This will permanently delete all conversation history. This action
              cannot be undone.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={handleCancelClear}
                className="flex-1 rounded-xl border border-black/10 bg-[#f0ede8] px-4 py-3 text-sm font-medium text-[#251a26] transition hover:bg-black/5 dark:border-white/10 dark:bg-[#2e2e2c] dark:text-[#f0ede8]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClear}
                className="flex-1 rounded-xl bg-red-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MemoryPanel;

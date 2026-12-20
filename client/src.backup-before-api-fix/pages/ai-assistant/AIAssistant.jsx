import { useState } from "react";
import ReactMarkdown from "react-markdown";

export default function AIAssistant() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    const trimmedMessage = message.trim();
    if (!trimmedMessage || loading) return;

    const updatedMessages = [
      ...messages,
      {
        role: "user",
        content: trimmedMessage,
      },
    ];

    setMessages(updatedMessages);
    setMessage("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch("http://localhost:3000/api/ai-assistant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "AI Assistant request failed");
      }

      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: data.answer,
        },
      ]);
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");

      // Keep the user's message in the conversation if the request fails.
      // They can retry it by sending the message again.
    } finally {
      setLoading(false);
    }
  }

  function clearConversation() {
    if (loading) return;

    setMessages([]);
    setError("");
  }

  return (
    <div className="min-h-full bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            ExcelFlow AI Assistant
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            How can I help you today?
          </h1>

          <p className="mt-2 max-w-2xl text-slate-500">
            Ask questions about Excel formulas, data analysis, or your workflow.
            Get clear answers to help you work smarter.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white">
                AI
              </div>

              <div>
                <h2 className="font-semibold text-slate-900">AI Assistant</h2>
                <p className="text-sm text-slate-500">
                  Ready to help with your data
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                Online
              </span>

              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={clearConversation}
                  disabled={loading}
                  className="text-sm font-medium text-slate-500 hover:text-red-600 disabled:opacity-50"
                >
                  New chat
                </button>
              )}
            </div>
          </div>

          <div className="min-h-64 space-y-5 bg-slate-50/70 p-5 sm:p-6">
            {messages.length === 0 && !loading && !error && (
              <div className="flex min-h-56 flex-col items-center justify-center text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-2xl">
                  ✨
                </div>

                <h3 className="text-lg font-semibold text-slate-800">
                  Your AI workspace
                </h3>

                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Enter a question below to get help with formulas, spreadsheets,
                  or data-related tasks.
                </p>
              </div>
            )}

            {messages.map((item, index) => (
              <div key={`${index}-${item.role}`}>
                {item.role === "user" ? (
                  <div className="ml-auto max-w-3xl rounded-2xl rounded-tr-sm bg-blue-600 px-4 py-3 text-sm leading-6 text-white">
                    {item.content}
                  </div>
                ) : (
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white">
                      AI
                    </div>

                    <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm border border-slate-200 bg-white p-5 shadow-sm">
                      <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Assistant response
                      </div>

                      <div className="prose prose-slate max-w-none break-words text-sm leading-7">
                        <ReactMarkdown>{item.content}</ReactMarkdown>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white">
                  AI
                </div>

                <div className="rounded-2xl rounded-tl-sm border border-slate-200 bg-white px-4 py-3 shadow-sm">
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-blue-500" />
                    Generating your answer...
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <p className="font-semibold">Something went wrong</p>
                <p className="mt-1">{error}</p>
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="border-t border-slate-100 p-4 sm:p-5"
          >
            <label
              htmlFor="assistant-message"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Your message
            </label>

            <div className="rounded-xl border border-slate-200 bg-white transition focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-50">
              <textarea
                id="assistant-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask about an Excel formula, your data, or an analysis..."
                rows={3}
                disabled={loading}
                className="w-full resize-y bg-transparent px-4 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 disabled:opacity-60"
              />

              <div className="flex items-center justify-between border-t border-slate-100 px-3 py-3">
                <p className="text-xs text-slate-400">
                  AI responses may need verification.
                </p>

                <button
                  type="submit"
                  disabled={loading || !message.trim()}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? "Generating..." : "Send"}
                  {!loading && <span aria-hidden="true">→</span>}
                </button>
              </div>
            </div>
          </form>
        </div>

        <p className="mt-4 text-center text-xs text-slate-400">
          ExcelFlow AI can make mistakes. Review important results before using
          them.
        </p>
      </div>
    </div>
  );
}
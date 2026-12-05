"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { cn } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";

import { ArrowUpIcon, ChatIcon, CloseIcon, DomoMark, SparklesIcon } from "./icons";

export const OPEN_CHAT_EVENT = "domoapp-open-chat";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);

  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={key} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={key} className="rounded bg-black/30 px-1 py-0.5 text-[11px] text-amber-200">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={key}>{part}</span>;
  });
}

function ChatMarkdown({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  let ordered = false;

  const flush = () => {
    if (list.length === 0) return;
    const items = list.map((item, index) => (
      <li key={`${blocks.length}-${index}`} className="pl-0.5">
        {renderInline(item, `${blocks.length}-${index}`)}
      </li>
    ));
    blocks.push(
      ordered ? (
        <ol key={`ol-${blocks.length}`} className="ml-4 list-decimal space-y-1">
          {items}
        </ol>
      ) : (
        <ul key={`ul-${blocks.length}`} className="ml-4 list-disc space-y-1">
          {items}
        </ul>
      ),
    );
    list = [];
  };

  lines.forEach((raw, index) => {
    const line = raw.trim();
    if (!line) {
      flush();
      return;
    }

    const bullet = /^[-*•]\s+(.*)$/.exec(line);
    if (bullet) {
      if (ordered) flush();
      ordered = false;
      list.push(bullet[1]);
      return;
    }

    const numbered = /^\d+[.)]\s+(.*)$/.exec(line);
    if (numbered) {
      if (!ordered) flush();
      ordered = true;
      list.push(numbered[1]);
      return;
    }

    flush();
    const heading = /^#{1,4}\s+(.*)$/.exec(line);
    if (heading) {
      blocks.push(
        <p key={`heading-${index}`} className="mt-1 font-semibold text-white">
          {renderInline(heading[1], `heading-${index}`)}
        </p>,
      );
      return;
    }

    blocks.push(
      <p key={`paragraph-${index}`}>{renderInline(line, `paragraph-${index}`)}</p>,
    );
  });

  flush();

  return <div className="space-y-1.5 text-[12.5px] leading-relaxed">{blocks}</div>;
}

export function MountChat() {
  const { lang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const idRef = useRef(0);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const openChat = () => setOpen(true);
    window.addEventListener(OPEN_CHAT_EVENT, openChat);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, openChat);
  }, []);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 120);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy, error]);

  const send = useCallback(
    async (raw?: string) => {
      const content = (raw ?? input).trim();
      if (!content || busy) return;

      const userMessage: Message = { id: ++idRef.current, role: "user", content };
      const next = [...messages, userMessage];

      setMessages(next);
      setInput("");
      setError(false);
      setBusy(true);

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: next.map((message) => ({ role: message.role, content: message.content })),
            lang,
          }),
        });

        const data = (await response.json().catch(() => null)) as { reply?: unknown } | null;
        if (!response.ok || typeof data?.reply !== "string" || !data.reply.trim()) {
          throw new Error("Invalid chat response");
        }

        setMessages((current) => [
          ...current,
          { id: ++idRef.current, role: "assistant", content: data.reply as string },
        ]);
      } catch {
        setError(true);
      } finally {
        setBusy(false);
      }
    },
    [busy, input, lang, messages],
  );

  const reset = useCallback(() => {
    if (busy) return;
    setMessages([]);
    setInput("");
    setError(false);
  }, [busy]);

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t.chat.open}
          className="group fixed bottom-5 right-5 z-40 inline-flex h-12 items-center gap-2 rounded-full border border-amber-300/30 bg-gradient-to-r from-amber-300 to-orange-400 pl-3.5 pr-5 text-xs font-bold text-[#1a1204] shadow-[0_18px_50px_-12px_rgba(246,196,83,0.7)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
        >
          <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-black/10">
            <SparklesIcon className="h-4 w-4" />
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-amber-300" />
          </span>
          {t.chat.open}
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label={t.chat.title}
          className="pop-in fixed inset-x-2 bottom-2 z-50 flex h-[min(640px,calc(100dvh-1rem))] flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#080e1b]/95 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:h-[min(640px,calc(100dvh-2.5rem))] sm:w-[420px]"
        >
          <header className="flex items-center gap-3 border-b border-white/[0.07] bg-white/[0.02] px-4 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-300/25 bg-gradient-to-br from-amber-300/15 via-white/[0.03] to-violet-500/15">
              <DomoMark className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold leading-tight text-white">
                Domo<span className="text-amber-300">App</span>{" "}
                <span className="font-medium text-slate-400">AI</span>
              </p>
              <p className="truncate text-[10px] text-slate-500">{t.chat.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={reset}
              disabled={busy || messages.length === 0}
              aria-label={t.chat.newChat}
              title={t.chat.newChat}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition hover:border-white/20 hover:text-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChatIcon className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.chat.close}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition hover:border-white/20 hover:text-slate-200"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.length === 0 && (
              <div className="space-y-3">
                <div className="rounded-2xl border border-amber-300/15 bg-amber-300/[0.04] p-4">
                  <p className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                    <SparklesIcon className="h-4 w-4 text-amber-300" />
                    {t.chat.welcomeTitle}
                  </p>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-400">
                    {t.chat.welcomeBody}
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  {t.chat.suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => void send(suggestion)}
                      className="rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2.5 text-left text-[11.5px] leading-snug text-slate-300 transition hover:border-amber-300/30 hover:bg-amber-300/[0.04] hover:text-amber-100"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}
              >
                <div
                  className={cn(
                    "max-w-[88%] rounded-2xl px-3.5 py-2.5",
                    message.role === "user"
                      ? "bg-gradient-to-br from-amber-300 to-orange-400 font-medium text-[#1a1204]"
                      : "border border-white/[0.07] bg-white/[0.03] text-slate-300",
                  )}
                >
                  {message.role === "assistant" ? (
                    <ChatMarkdown content={message.content} />
                  ) : (
                    <p className="whitespace-pre-wrap text-[12.5px] leading-relaxed">
                      {message.content}
                    </p>
                  )}
                </div>
              </div>
            ))}

            {busy && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-2.5 text-[11px] text-slate-400">
                  <span className="flex gap-1">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-amber-300 [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-amber-300 [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-amber-300" />
                  </span>
                  {t.chat.thinking}
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-rose-400/20 bg-rose-400/[0.07] px-3 py-2 text-[11px] leading-relaxed text-rose-200">
                {t.chat.error}
              </div>
            )}

            <div ref={endRef} />
          </div>

          <div className="border-t border-white/[0.07] bg-black/20 p-3">
            <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-1.5 transition focus-within:border-amber-300/40">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void send();
                  }
                }}
                placeholder={t.chat.placeholder}
                aria-label={t.chat.placeholder}
                className="max-h-28 min-h-8 flex-1 resize-none bg-transparent px-2 py-1.5 text-[12.5px] text-slate-200 outline-none placeholder:text-slate-500 [field-sizing:content]"
              />
              <button
                type="button"
                onClick={() => void send()}
                disabled={!input.trim() || busy}
                aria-label={t.chat.send}
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition",
                  input.trim() && !busy
                    ? "bg-amber-300 text-[#1a1204] hover:brightness-110"
                    : "bg-white/[0.06] text-slate-600",
                )}
              >
                <ArrowUpIcon className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 px-1 text-[9.5px] leading-relaxed text-slate-600">
              {t.chat.disclaimer}
            </p>
          </div>
        </div>
      )}
    </>
  );
}

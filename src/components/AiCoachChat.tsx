'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { FitForgeApi } from '@/services/api';
import Link from 'next/link';
import { Sparkles, X, Send, Dumbbell, Bot } from 'lucide-react';

interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
  time: Date;
}

export default function AiCoachChat({ inline = false, onReply }: { inline?: boolean; onReply?: () => void } = {}) {
  const { data: session } = useSession();
  const dialog = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'ai',
      text: "What would you like to work on today? Tell me about your routine, equipment or meal preferences.",
      time: new Date(),
    },
  ]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      if (!dialog.current?.open) dialog.current?.showModal();
      scrollToBottom();
    }
  }, [isOpen, messages, loading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    if (!session) {
      setMessages((prev) => [
        ...prev,
        { sender: 'user', text: prompt, time: new Date() },
        { sender: 'ai', text: 'Please sign in to chat with the AI Fitness Coach.', time: new Date() },
      ]);
      setPrompt('');
      return;
    }

    const userText = prompt;
    setMessages((prev) => [...prev, { sender: 'user', text: userText, time: new Date() }]);
    setPrompt('');
    setLoading(true);

    try {
      const context = messages.slice(1).slice(-6).map(m => `${m.sender}: ${m.text}`).join("\n").slice(-12000);
      const res = await FitForgeApi.ai.chat(userText, session.accessToken as string, context);
      if (res.success && res.data) {
        onReply?.();
        setMessages((prev) => [
          ...prev,
          { sender: 'ai', text: res.data.response, time: new Date() },
        ]);
      } else {
        throw new Error('AI was unable to formulate a response.');
      }
    } catch {
      setPrompt(userText);
      setMessages((prev) => [
        ...prev,
        { sender: 'ai', text: 'Couldn’t reach the coach. Your question is ready to retry.', time: new Date() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button aria-haspopup="dialog" onClick={() => setIsOpen(true)}
        className={inline
          ? "flex items-center gap-2 rounded-full bg-volt px-5 py-3 text-sm font-bold text-black"
          : "flex items-center gap-2 rounded-full border border-white/60 bg-black/40 px-4 py-3 text-sm font-bold text-white hover:bg-white/20 sm:px-6 sm:text-base"}>
        <Sparkles size={17}/> Ask AI coach
      </button>
      {isOpen && (
        <dialog ref={dialog} onClose={() => setIsOpen(false)} aria-label="AI fitness coach"
          className="my-0 mr-0 ml-auto flex h-dvh max-h-dvh w-full max-w-[450px] flex-col border-l border-border bg-card text-base font-normal text-foreground shadow-2xl backdrop:bg-black/50">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border/40 bg-secondary/10 dark:bg-card/25 rounded-t-2xl">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Dumbbell className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-foreground flex items-center gap-1">
                  FitForge AI Coach <Sparkles className="h-3.5 w-3.5 text-accent" />
                </h3>
                <span className="text-[10px] text-accent font-semibold uppercase tracking-wider flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent animate-ping" /> {session ? "Saved in AI history" : "Sign in to chat"}
                </span>
              </div>
            </div>
            <button
              aria-label="Close coach" onClick={() => dialog.current?.close()}
              className="p-3 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages body */}
          <div role="log" aria-label="Coach messages" className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-4 sm:p-6">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex gap-3 max-w-[85%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold ${
                    msg.sender === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-secondary-foreground'
                  }`}
                >
                  {msg.sender === 'user' ? 'ME' : <Bot className="h-4 w-4" />}
                </div>
                <div
                  className={`min-w-0 rounded-2xl px-4 py-2.5 text-sm shadow-sm [overflow-wrap:anywhere] ${
                    msg.sender === 'user'
                      ? 'bg-primary text-primary-foreground rounded-tr-none'
                      : 'bg-card text-card-foreground border border-border/40 rounded-tl-none'
                  }`}
                >
                  <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>
                  <span
                    className={`block mt-1 text-[11px] text-right ${
                      msg.sender === 'user' ? 'opacity-80' : 'text-muted-foreground'
                    }`}
                  >
                    {msg.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}

            {/* Loading Indicator */}
            {loading && (
              <div className="flex gap-3 max-w-[80%] mr-auto items-center">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground text-xs font-semibold">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="bg-card text-card-foreground border border-border/40 rounded-2xl rounded-tl-none px-4 py-3 flex gap-1.5 shadow-sm">
                  <span className="h-2 w-2 rounded-full bg-primary/80 animate-bounce [animation-delay:-0.3s]" />
                  <span className="h-2 w-2 rounded-full bg-primary/80 animate-bounce [animation-delay:-0.15s]" />
                  <span className="h-2 w-2 rounded-full bg-primary/80 animate-bounce" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {!session ? <Link href="/auth/login" className="m-4 rounded-full bg-volt px-5 py-3 text-center font-bold text-black">Sign in to chat</Link> : (
          <form
            onSubmit={handleSend}
            className="p-4 border-t border-border/40 bg-secondary/10 dark:bg-card/25 rounded-b-2xl flex gap-2"
          >
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              aria-label="Message coach" maxLength={4000} placeholder="Ask about your plan…"
              disabled={loading}
              className="min-w-0 flex-1 bg-card text-foreground text-sm rounded-xl border border-border px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary disabled:opacity-50"
            />
            <button
              type="submit" aria-label="Send message"
              disabled={loading || !prompt.trim()}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow hover:bg-primary/95 hover:scale-[1.02] active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
          )}
        </dialog>
      )}
    </>
  );
}

"use client";

import { useState, useRef, useEffect } from "react";
import { useStore } from "@/lib/store";
import { store } from "@/lib/store";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Send, Bot, User, Sparkles } from "lucide-react";

// ─── helpers ────────────────────────────────────────────────────────────────

function formatTimestamp(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  } catch {
    return "";
  }
}

// ─── message bubble ──────────────────────────────────────────────────────────

interface MessageBubbleProps {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

function MessageBubble({ role, content, timestamp }: MessageBubbleProps) {
  const isUser = role === "user";

  return (
    <div className={`flex items-end gap-2.5 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      {/* avatar */}
      <div
        className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-muted border border-border text-muted-foreground"
        }`}
      >
        {isUser ? <User className="size-4" /> : <Bot className="size-4" />}
      </div>

      {/* bubble */}
      <div className={`flex flex-col gap-1 max-w-[75%] ${isUser ? "items-end" : "items-start"}`}>
        <div
          className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
            isUser
              ? "bg-primary text-primary-foreground rounded-br-sm"
              : "bg-muted text-foreground border border-border/50 rounded-bl-sm"
          }`}
        >
          {content}
        </div>
        <span className="text-[10px] text-muted-foreground/60 px-1">
          {formatTimestamp(timestamp)}
        </span>
      </div>
    </div>
  );
}

// ─── page ────────────────────────────────────────────────────────────────────

export default function AgentPage() {
  const { data, setData } = useStore();
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const messages = data.agentMessages ?? [];

  // auto-scroll to bottom when messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function handleSend() {
    const text = input.trim();
    if (!text || isSending) return;

    setInput("");
    setIsSending(true);

    // add user message
    setData((prev) => store.addMessage(prev, "user", text));

    // simulate assistant response after 500ms
    setTimeout(() => {
      setData((prev) =>
        store.addMessage(
          prev,
          "assistant",
          `Agent integration coming soon — I received: ${text}`
        )
      );
      setIsSending(false);
      inputRef.current?.focus();
    }, 500);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* header */}
      <div className="flex items-center gap-3 pb-4 border-b border-border">
        <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 border border-primary/30">
          <Sparkles className="size-5 text-primary" />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight text-foreground leading-tight">
            Pax Agent
          </h1>
          <div className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-success inline-block" />
            <span className="text-xs text-muted-foreground">Online</span>
            <Badge variant="outline" className="text-[10px] h-4 ml-1">
              Preview
            </Badge>
          </div>
        </div>
      </div>

      {/* message area */}
      <ScrollArea className="flex-1 py-4">
        <div className="flex flex-col gap-4 pr-2">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20 mb-4">
                <Bot className="size-7 text-primary" />
              </div>
              <p className="font-semibold text-foreground">How can I help?</p>
              <p className="text-sm text-muted-foreground mt-1 max-w-xs">
                Ask me anything about your projects, tasks, or people. Agent
                integration coming soon.
              </p>
            </div>
          ) : (
            messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                role={msg.role}
                content={msg.content}
                timestamp={msg.timestamp}
              />
            ))
          )}
          {/* typing indicator */}
          {isSending && (
            <div className="flex items-end gap-2.5">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted border border-border text-muted-foreground">
                <Bot className="size-4" />
              </div>
              <div className="bg-muted border border-border/50 rounded-2xl rounded-bl-sm px-4 py-3">
                <div className="flex gap-1 items-center h-4">
                  <span className="size-1.5 rounded-full bg-muted-foreground/60 animate-bounce [animation-delay:0ms]" />
                  <span className="size-1.5 rounded-full bg-muted-foreground/60 animate-bounce [animation-delay:150ms]" />
                  <span className="size-1.5 rounded-full bg-muted-foreground/60 animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      {/* input area */}
      <div className="pt-4 border-t border-border">
        <div className="flex items-center gap-2 bg-muted/40 border border-border rounded-xl px-3 py-2 focus-within:border-primary/50 focus-within:bg-muted/60 transition-colors">
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message Pax Agent…"
            disabled={isSending}
            className="flex-1 border-0 bg-transparent shadow-none focus-visible:ring-0 focus-visible:border-0 px-0 text-sm placeholder:text-muted-foreground/50"
          />
          <Button
            size="icon-sm"
            onClick={handleSend}
            disabled={!input.trim() || isSending}
            className="shrink-0"
          >
            <Send />
          </Button>
        </div>
        <p className="text-[11px] text-muted-foreground/50 text-center mt-2">
          Press Enter to send
        </p>
      </div>
    </div>
  );
}

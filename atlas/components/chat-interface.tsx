"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { X, Send, Sparkles } from "lucide-react"

interface Message {
  role: "user" | "assistant"
  content: string
  sources?: string[]
}

const suggestedQuestions = [
  "Which neighborhoods have the highest poverty but fewest churches?",
  "Who is working on homelessness in East Louisville?",
  "What unique ministry approaches could be replicated?",
  "Where are the top strategic opportunities?",
]

export function ChatInterface({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "I'm your research assistant for Louisville's network intelligence. I can help you explore insights from your city report. What would you like to know?",
    },
  ])
  const [input, setInput] = useState("")
  const [isThinking, setIsThinking] = useState(false)

  const handleSend = async () => {
    if (!input.trim()) return

    const userMessage = input
    setInput("")
    setMessages((prev) => [...prev, { role: "user", content: userMessage }])
    setIsThinking(true)

    // Simulate AI response
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Based on the Louisville Network Report, there are three key areas where high poverty meets limited church presence: Newburg (22% poverty rate, only 4 active churches), Shively West (26% poverty rate, 3 churches), and Portland (24% poverty rate, 5 churches). These neighborhoods represent significant opportunities for strategic church planting or partnership expansion.",
          sources: ["Louisville Demographics Report", "Church Location Analysis", "Community Needs Assessment"],
        },
      ])
      setIsThinking(false)
    }, 1500)
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-foreground">AI Assistant</h3>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((message, i) => (
            <div key={i} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] rounded-lg p-3 ${
                  message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                }`}
              >
                <p className="text-sm leading-relaxed">{message.content}</p>
                {message.sources && (
                  <div className="mt-2 pt-2 border-t border-border/20">
                    <p className="text-xs opacity-70 mb-1">Sources:</p>
                    {message.sources.map((source, j) => (
                      <p key={j} className="text-xs opacity-70">
                        • {source}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {isThinking && (
            <div className="flex justify-start">
              <div className="bg-muted rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-foreground/30 animate-pulse" />
                  <div className="w-2 h-2 rounded-full bg-foreground/30 animate-pulse delay-150" />
                  <div className="w-2 h-2 rounded-full bg-foreground/30 animate-pulse delay-300" />
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Suggested Questions */}
      {messages.length === 1 && (
        <div className="p-4 border-t border-border space-y-2">
          <p className="text-xs font-medium text-muted-foreground mb-2">Suggested questions:</p>
          {suggestedQuestions.map((q, i) => (
            <button
              key={i}
              onClick={() => setInput(q)}
              className="w-full text-left text-xs p-2 rounded-md bg-secondary hover:bg-secondary/80 text-secondary-foreground transition-colors"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-border">
        <div className="flex gap-2">
          <Input
            placeholder="Ask a question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            className="flex-1"
          />
          <Button onClick={handleSend} size="icon">
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

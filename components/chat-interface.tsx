"use client"

import { useState, useEffect, useRef } from "react"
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

interface ChatInterfaceProps {
  onClose: () => void
  activeCity?: string
  initialQuery?: string
}

export function ChatInterface({ onClose, activeCity = "louisville", initialQuery }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        `I'm your research assistant for ${activeCity.charAt(0).toUpperCase() + activeCity.slice(1)}'s network intelligence. I can help you explore insights from your city report. What would you like to know?`,
    },
  ])
  const [input, setInput] = useState("")
  const [isThinking, setIsThinking] = useState(false)
  
  // Use a ref to track if we've processed the initial query to prevent double sending
  const initialQueryProcessed = useRef(false)

  const handleSend = async (textInput?: string) => {
    const messageText = textInput || input
    if (!messageText.trim()) return

    const userMessage = messageText
    setInput("")
    setMessages((prev) => [...prev, { role: "user", content: userMessage }])
    setIsThinking(true)

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }))
      
      const response = await fetch(`/api/city-chat/${activeCity}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage, history }),
      })

      if (!response.ok) throw new Error("Failed to get response")

      const data = await response.json()
      
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.content,
          sources: data.sources,
        },
      ])
    } catch (error) {
      console.error("Chat error:", error)
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "I'm sorry, I encountered an error while analyzing the documents. Please try again.",
        },
      ])
    } finally {
      setIsThinking(false)
    }
  }

  useEffect(() => {
    if (initialQuery && !initialQueryProcessed.current) {
      initialQueryProcessed.current = true
      handleSend(initialQuery)
    }
  }, [initialQuery])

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
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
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
      {messages.length === 1 && !isThinking && (
        <div className="p-4 border-t border-border space-y-2">
          <p className="text-xs font-medium text-muted-foreground mb-2">Suggested questions:</p>
          {suggestedQuestions.map((q, i) => (
            <button
              key={i}
              onClick={() => handleSend(q)}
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
          <Button onClick={() => handleSend()} size="icon">
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface Message {
  role: 'user' | 'assistant'
  content: string
  model?: string
}

export function AIChatPanel({ quickQuestions }: { quickQuestions?: string[] }) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [streamingText, setStreamingText] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef?.current?.scrollTo?.({ top: scrollRef?.current?.scrollHeight ?? 0, behavior: 'smooth' })
  }, [messages, streamingText])

  const sendMessage = async (question?: string) => {
    const q = question ?? input
    if (!q?.trim?.() || streaming) return

    const userMsg: Message = { role: 'user', content: q?.trim?.() ?? '' }
    setMessages((prev: Message[]) => [...(prev ?? []), userMsg])
    setInput('')
    setStreaming(true)
    setStreamingText('')

    try {
      const response = await fetch('/api/ai-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q?.trim?.() ?? '' }),
      })

      if (!response?.ok) {
        throw new Error(`API returned ${response?.status}`)
      }

      const reader = response?.body?.getReader()
      if (!reader) throw new Error('No response body')

      const decoder = new TextDecoder()
      let buffer = ''
      let partialRead = ''
      let usedModel = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        partialRead += decoder.decode(value, { stream: true })
        const lines = partialRead.split('\n')
        partialRead = lines.pop() ?? ''

        for (const line of lines) {
          if (line?.startsWith?.('data: ')) {
            const data = line.slice(6)
            try {
              const parsed = JSON.parse(data)
              if (parsed?.status === 'streaming') {
                buffer += parsed?.chunk ?? ''
                setStreamingText(buffer)
                usedModel = parsed?.model ?? usedModel
              } else if (parsed?.status === 'completed') {
                const finalText = parsed?.result ?? buffer
                usedModel = parsed?.model ?? usedModel
                setMessages((prev: Message[]) => [
                  ...(prev ?? []),
                  { role: 'assistant', content: finalText, model: usedModel },
                ])
                setStreamingText('')
                break
              } else if (parsed?.status === 'error') {
                setMessages((prev: Message[]) => [
                  ...(prev ?? []),
                  { role: 'assistant', content: `Error: ${parsed?.message ?? 'Unknown error'}` },
                ])
                setStreamingText('')
                break
              }
            } catch {
              // skip invalid JSON
            }
          }
        }
      }

      // If we have buffer but no completed message, add it
      if (buffer && !messages?.some?.((m: Message) => m?.content === buffer)) {
        setMessages((prev: Message[]) => {
          const last = prev?.[prev.length - 1]
          if (last?.role === 'assistant' && last?.content === buffer) return prev
          return [...(prev ?? []), { role: 'assistant', content: buffer, model: usedModel }]
        })
        setStreamingText('')
      }
    } catch (err: any) {
      console.error('Chat error:', err)
      setMessages((prev: Message[]) => [
        ...(prev ?? []),
        { role: 'assistant', content: `Failed to get response: ${err?.message ?? 'Unknown error'}` },
      ])
      setStreamingText('')
    } finally {
      setStreaming(false)
    }
  }

  return (
    <div className="bg-card rounded-xl flex flex-col h-[600px]" style={{ boxShadow: 'var(--shadow-md)' }}>
      {/* Header */}
      <div className="flex items-center gap-2 px-5 py-3 border-b border-border">
        <Sparkles className="w-4 h-4 text-primary" />
        <h3 className="font-display text-sm font-semibold text-foreground">AI CRE Analyst</h3>
        <span className="text-[10px] text-muted-foreground ml-auto">Powered by LLM Cascade</span>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {(messages?.length ?? 0) === 0 && !streaming && (
          <div className="text-center py-8">
            <Bot className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">Ask me anything about CRE growth trends</p>
            {(quickQuestions?.length ?? 0) > 0 && (
              <div className="mt-4 flex flex-wrap gap-2 justify-center">
                {(quickQuestions ?? []).slice(0, 4).map((q: string, i: number) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(q)}
                    className="text-[10px] px-3 py-1.5 bg-muted rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {(messages ?? []).map((msg: Message, i: number) => (
          <div key={i} className={cn('flex gap-3', msg?.role === 'user' ? 'justify-end' : 'justify-start')}>
            {msg?.role === 'assistant' && (
              <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-primary" />
              </div>
            )}
            <div className={cn(
              'max-w-[80%] rounded-xl px-4 py-3 text-xs leading-relaxed',
              msg?.role === 'user'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-foreground'
            )}>
              <div className="whitespace-pre-wrap">{msg?.content ?? ''}</div>
              {msg?.model && (
                <div className="mt-1 text-[9px] opacity-60">via {msg.model}</div>
              )}
            </div>
            {msg?.role === 'user' && (
              <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4 text-muted-foreground" />
              </div>
            )}
          </div>
        ))}

        {streaming && streamingText && (
          <div className="flex gap-3">
            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Bot className="w-4 h-4 text-primary" />
            </div>
            <div className="max-w-[80%] rounded-xl px-4 py-3 text-xs leading-relaxed bg-muted text-foreground">
              <div className="whitespace-pre-wrap">{streamingText}</div>
              <span className="inline-block w-1.5 h-4 bg-primary/60 animate-pulse ml-0.5" />
            </div>
          </div>
        )}

        {streaming && !streamingText && (
          <div className="flex gap-3">
            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Bot className="w-4 h-4 text-primary" />
            </div>
            <div className="rounded-xl px-4 py-3 bg-muted">
              <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-3 border-t border-border">
        <form
          onSubmit={(e: any) => {
            e?.preventDefault?.()
            sendMessage()
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e: any) => setInput(e?.target?.value ?? '')}
            placeholder="Ask about CRE trends, Z-scores, market analysis..."
            className="flex-1 bg-muted rounded-lg px-4 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            disabled={streaming}
          />
          <Button
            type="submit"
            size="sm"
            disabled={streaming || !(input?.trim?.())}
            className="h-9 w-9 p-0"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  )
}

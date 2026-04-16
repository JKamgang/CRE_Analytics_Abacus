export const dynamic = "force-dynamic";

import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'

const LLM_MODELS = [
  'gemini-2.5-flash',
  'gpt-5.4-mini',
  'meta-llama/Meta-Llama-3.1-8B-Instruct',
]

async function tryLLMCascade(
  messages: Array<{ role: string; content: string }>,
  controller: ReadableStreamDefaultController,
  encoder: TextEncoder
): Promise<boolean> {
  for (const model of LLM_MODELS) {
    try {
      const progressData = JSON.stringify({
        status: 'processing',
        message: `Trying ${model}...`,
      })
      controller.enqueue(encoder.encode(`data: ${progressData}\n\n`))

      const response = await fetch('https://apps.abacus.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.ABACUSAI_API_KEY}`,
        },
        body: JSON.stringify({
          model,
          messages,
          stream: true,
          max_tokens: 2000,
        }),
      })

      if (!response?.ok) {
        console.error(`Model ${model} failed with status ${response?.status}`)
        continue
      }

      const reader = response?.body?.getReader()
      if (!reader) continue

      const decoder = new TextDecoder()
      let buffer = ''
      let partialRead = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        partialRead += decoder.decode(value, { stream: true })
        const lines = partialRead.split('\n')
        partialRead = lines.pop() ?? ''

        for (const line of lines) {
          if (line?.startsWith('data: ')) {
            const data = line.slice(6)
            if (data === '[DONE]') {
              const finalData = JSON.stringify({
                status: 'completed',
                result: buffer,
                model,
              })
              controller.enqueue(encoder.encode(`data: ${finalData}\n\n`))
              return true
            }
            try {
              const parsed = JSON.parse(data)
              const content = parsed?.choices?.[0]?.delta?.content ?? ''
              if (content) {
                buffer += content
                const chunkData = JSON.stringify({
                  status: 'streaming',
                  chunk: content,
                  model,
                })
                controller.enqueue(encoder.encode(`data: ${chunkData}\n\n`))
              }
            } catch {
              // Skip invalid JSON
            }
          }
        }
      }

      if (buffer) {
        const finalData = JSON.stringify({
          status: 'completed',
          result: buffer,
          model,
        })
        controller.enqueue(encoder.encode(`data: ${finalData}\n\n`))
        return true
      }
    } catch (error: any) {
      console.error(`Model ${model} error:`, error?.message)
      continue
    }
  }
  return false
}

export async function POST(request: NextRequest) {
  try {
    const body = await request?.json()
    const question = body?.question ?? ''
    const context = body?.context ?? ''

    if (!question) {
      return new Response(
        JSON.stringify({ error: 'Question is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Fetch summary data for context
    let dataContext = context
    if (!dataContext) {
      try {
        const projects = await prisma.project.findMany({ take: 40 })
        const cremi = await prisma.cremiIndex.findMany({ orderBy: { date: 'desc' }, take: 10 })
        dataContext = `Current CRE Data Summary:\n- Total projects tracked: ${projects?.length ?? 0}\n- Regions: Atlanta (${(projects ?? []).filter((p: any) => p?.region === 'atlanta')?.length ?? 0} projects), DC (${(projects ?? []).filter((p: any) => p?.region === 'dc')?.length ?? 0} projects)\n- Status breakdown: Completed (${(projects ?? []).filter((p: any) => p?.status === 'completed')?.length ?? 0}), Under Construction (${(projects ?? []).filter((p: any) => p?.status === 'under_construction')?.length ?? 0}), Pipeline (${(projects ?? []).filter((p: any) => p?.status === 'pipeline')?.length ?? 0})\n- Total value: $${Math.round((projects ?? []).reduce((s: number, p: any) => s + (p?.value ?? 0), 0))}M\n- Latest CREMI: ${(cremi ?? []).map((c: any) => `${c?.region}: ${c?.value}`).join(', ')}`
      } catch {
        dataContext = 'Unable to fetch live data context.'
      }
    }

    const systemPrompt = `You are an expert CRE (Commercial Real Estate) analyst for Alile CRE Growth Analytics. You provide data-driven insights about commercial real estate growth patterns in Atlanta and Washington DC metro areas.

Key concepts you know:
- Growth Pressure Index: composite of permit intensity, CREMI delta, and absorption rate
- Z-Score normalization: standardizing metrics to compare regions fairly
- CREMI: Commercial Real Estate Market Index (measures market health 0-100)
- Sector analysis: multifamily, office, industrial, retail, hotel, mixed-use

${dataContext}

Provide concise, professional analysis. Use specific numbers when available. Format with clear paragraphs.`

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: question },
    ]

    const stream = new ReadableStream({
      async start(controller: ReadableStreamDefaultController) {
        const encoder = new TextEncoder()
        try {
          const success = await tryLLMCascade(messages, controller, encoder)
          if (!success) {
            const errorData = JSON.stringify({
              status: 'error',
              message: 'All LLM models failed. Please try again later.',
            })
            controller.enqueue(encoder.encode(`data: ${errorData}\n\n`))
          }
        } catch (error: any) {
          const errorData = JSON.stringify({
            status: 'error',
            message: error?.message ?? 'Streaming failed',
          })
          controller.enqueue(encoder.encode(`data: ${errorData}\n\n`))
        } finally {
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (error: any) {
    console.error('AI Insights error:', error)
    return new Response(
      JSON.stringify({ error: error?.message ?? 'Failed to generate insights' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

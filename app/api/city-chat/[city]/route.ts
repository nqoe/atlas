import { NextRequest, NextResponse } from "next/server"
import { extractTextFromDocx } from "@/lib/city-data-processor"
import path from "path"
import fs from "fs"
import OpenAI from "openai"

const openai = new OpenAI({
  apiKey: process.env.GROK_API_KEY || "",
  baseURL: "https://api.x.ai/v1",
})

export async function POST(
  request: NextRequest,
  props: { params: Promise<{ city: string }> }
) {
  const params = await props.params;
  const city = params.city
  const { message, history } = await request.json()

  const dataDir = path.join(process.cwd(), "data", city)
  
  if (!fs.existsSync(dataDir)) {
    return NextResponse.json({ error: "City not found" }, { status: 404 })
  }

  // Load document context (cached if possible, but reading text is fast enough for now)
  const files = fs.readdirSync(dataDir).filter(file => file.endsWith(".docx"))
  let context = ""
  for (const file of files) {
    const text = await extractTextFromDocx(path.join(dataDir, file))
    context += `\n--- Document: ${file} ---\n${text}\n`
  }

  const systemPrompt = `
    You are a helpful research assistant for the "Atlas" city intelligence platform.
    You have access to the following documents about ${city.charAt(0).toUpperCase() + city.slice(1)}.
    
    Use the provided context to answer the user's questions accurately.
    If the answer is not in the documents, say so, but try to infer helpful insights where possible.
    Cite the document names if relevant.

    Context:
    ${context.substring(0, 100000)}
  `

  try {
    const completion = await openai.chat.completions.create({
      model: "grok-2-latest",
      messages: [
        { role: "system", content: systemPrompt },
        ...history,
        { role: "user", content: message }
      ],
    })

    return NextResponse.json({
      content: completion.choices[0].message.content,
      sources: files // Simple source attribution
    })
  } catch (error) {
    console.error("Error calling Chat API:", error)
    return NextResponse.json({ error: "Failed to generate response" }, { status: 500 })
  }
}


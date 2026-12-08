import { createOpenAICompatible } from '@ai-sdk/openai-compatible'
import { convertToModelMessages, streamText } from 'ai'

// Docus's assistant endpoint, served through OpenRouter instead of the Vercel AI Gateway.
// Same tools (the docs' MCP server), prompt and limits; only the provider differs.
// The model is `docus.assistant.model` in nuxt.config.ts, overridable with NUXT_ASSISTANT_MODEL.
const openrouter = createOpenAICompatible({
  name: 'openrouter',
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
})

export default defineEventHandler(async (event) => {
  const { messages } = await readBody(event)

  return createAssistantResponse(streamText({
    ...await getAssistantDefaultOptions(event),
    model: openrouter(useRuntimeConfig().assistant.model),
    messages: await convertToModelMessages(messages),
  }))
})

require('dotenv').config();
const Anthropic = require('@anthropic-ai/sdk');
const { tavilySearch } = require('./tavilyService');
const { SYSTEM_PROMPT, buildUserPrompt } = require('../utils/jurisprudenciaPrompts');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Max chars for Tavily answer summary passed to Claude (~150 tokens)
const MAX_ANSWER_CHARS = 600;

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const TOOLS = [
  {
    name: 'buscar_jurisprudencia',
    description:
      'Busca jurisprudencia y fallos en internet usando Tavily. Usá esta herramienta múltiples veces con queries variadas para obtener resultados completos.',
    input_schema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Query de búsqueda legal específica en español (ej: "despido sin causa LCT art 245 CNAT 2023")',
        },
      },
      required: ['query'],
    },
  },
];

async function runResearchAgent(caseDescription) {
  let searches = 0;
  const messages = [
    {
      role: 'user',
      content: buildUserPrompt(caseDescription),
    },
  ];

  let response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    tools: TOOLS,
    messages,
  });

  // Agentic loop — continue while Claude wants to use tools
  while (response.stop_reason === 'tool_use') {
    const toolUseBlocks = response.content.filter((block) => block.type === 'tool_use');

    // Append assistant message with all content blocks
    messages.push({ role: 'assistant', content: response.content });

    // Execute all tool calls and collect results
    const toolResults = [];
    for (const toolUse of toolUseBlocks) {
      let toolOutput;
      try {
        const { query } = toolUse.input;
        console.log(`[Agent] Búsqueda #${searches + 1}: "${query}"`);
        const searchResult = await tavilySearch(query);
        searches += 1;

        // Format results for Claude consumption
        const formattedResults = searchResult.results
          .map((r, i) => `${i + 1}. **${r.title}**\n   URL: ${r.url}\n   ${r.content}`)
          .join('\n\n');

        const answerSnippet = searchResult.answer
          ? `**Respuesta directa:** ${searchResult.answer.slice(0, MAX_ANSWER_CHARS)}\n\n`
          : '';
        toolOutput = formattedResults
          ? `${answerSnippet}**Resultados encontrados:**\n${formattedResults}`
          : 'No se encontraron resultados para esta búsqueda. Intentá con otra query.';
      } catch (err) {
        console.error(`[Agent] Error en búsqueda:`, err.message);
        toolOutput = `Error al buscar: ${err.message}. Intentá con una query diferente.`;
      }

      toolResults.push({
        type: 'tool_result',
        tool_use_id: toolUse.id,
        content: toolOutput,
      });
    }

    // Append tool results and get next Claude response
    messages.push({ role: 'user', content: toolResults });

    // 2s pause between API calls to stay within the 30k tokens/min rate limit
    await sleep(2000);

    response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      tools: TOOLS,
      messages,
    });
  }

  // Extract final text response
  const synthesis = response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('\n');

  console.log(`[Agent] Investigación completada. Búsquedas realizadas: ${searches}`);
  return { synthesis, searches };
}

module.exports = { runResearchAgent };

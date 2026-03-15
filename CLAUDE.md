# Project: Agente Jurisprudencia

## Stack
- Frontend: React + Vite + Zustand + React Query
- Backend: Express + Zod + Tavily SDK + Anthropic SDK

## React Rules
- Functional components only, no class components
- Custom hooks live in /hooks, named useXxx
- API calls only through /services layer
- All components under 150 lines — split if larger

## Express Rules
- Routes → Controllers → Services pattern
- Validate all inputs with Zod before controller logic
- Use asyncHandler wrapper on all route handlers
- Never log or expose API keys in responses

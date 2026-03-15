# Agente de Jurisprudencia Laboral Argentina

Aplicación full-stack que toma la descripción de un caso laboral, realiza una búsqueda autónoma de jurisprudencia argentina usando un loop agéntico (Claude + Tavily), y genera un informe PDF profesional descargable.

## Setup

### Backend

```bash
cd backend
cp .env.example .env
# Editá .env y agregá tu ANTHROPIC_API_KEY (TAVILY_API_KEY ya está configurada)
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Uso

1. Abrí [http://localhost:5173](http://localhost:5173)
2. Describí el caso laboral con detalle (mínimo 20 caracteres)
3. Hacé clic en **Investigar Jurisprudencia** (o `Ctrl+Enter`)
4. El agente buscará automáticamente en SAIJ, CNAT, CSJN y otras fuentes
5. Descargá el informe PDF con fallos, citas y URLs verificables

## Arquitectura

```
CaseForm (input) → POST /api/research → Zod validation
  → runResearchAgent (agentic loop)
      → Claude claude-sonnet-4-20250514 con tool "buscar_jurisprudencia"
      → tavilySearch × N veces hasta end_turn
  → generatePDF (pdfkit)
  → PDF buffer → Content-Disposition: attachment
```

## Variables de entorno (backend/.env)

| Variable | Descripción |
|---|---|
| `ANTHROPIC_API_KEY` | Clave API de Anthropic (requerida) |
| `TAVILY_API_KEY` | Clave API de Tavily (ya incluida en .env.example) |
| `PORT` | Puerto del servidor (default: 3001) |

## Notas

- El loop agéntico ejecuta típicamente 4–8 búsquedas Tavily por caso
- El PDF incluye links clickeables a las fuentes
- Los informes se generan con timestamp en el nombre del archivo
- **Verificar siempre los fallos en las fuentes originales antes de uso profesional**

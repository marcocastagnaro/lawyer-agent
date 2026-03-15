const { z } = require('zod');
const { runResearchAgent } = require('../services/agentService');
const { generatePDF, pdfTimestamp } = require('../services/pdfService');

const ResearchSchema = z.object({
  caseDescription: z
    .string()
    .min(20, 'La descripción del caso debe tener al menos 20 caracteres')
    .max(3000, 'La descripción del caso no puede superar los 3000 caracteres'),
});

async function researchCase(req, res) {
  // Validate input
  const parsed = ResearchSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Datos inválidos',
      details: parsed.error.errors.map((e) => e.message),
    });
  }

  const { caseDescription } = parsed.data;

  console.log(`[Controller] Nueva consulta de investigación (${caseDescription.length} chars)`);

  // Run agentic research loop
  const { synthesis, searches } = await runResearchAgent(caseDescription);

  console.log(`[Controller] Agente completó ${searches} búsquedas. Generando PDF...`);

  // Generate PDF report
  const pdfBuffer = await generatePDF(caseDescription, synthesis);

  // Build filename with timestamp
  const timestamp = pdfTimestamp();
  const filename = `jurisprudencia-laboral-${timestamp}.pdf`;

  // Send PDF as download
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Length', pdfBuffer.length);
  res.setHeader('X-Searches-Performed', String(searches));

  res.send(pdfBuffer);
}

module.exports = { researchCase };

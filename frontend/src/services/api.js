/**
 * POST /api/research
 * Sends case description to backend agentic loop and returns PDF blob.
 */
export async function researchCase(caseDescription) {
  const response = await fetch('/api/research', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ caseDescription }),
  });

  if (!response.ok) {
    let errorMessage = `Error del servidor (${response.status})`;
    try {
      const json = await response.json();
      errorMessage = json.error || json.details?.join(', ') || errorMessage;
    } catch {
      // response was not JSON
    }
    throw new Error(errorMessage);
  }

  const blob = await response.blob();
  return blob;
}

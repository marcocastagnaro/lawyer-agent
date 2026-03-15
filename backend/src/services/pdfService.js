const PDFDocument = require('pdfkit');

// Colors
const COLORS = {
  navy: '#1a2744',
  gold: '#c9a84c',
  darkGray: '#333333',
  mediumGray: '#555555',
  lightGray: '#888888',
  blue: '#1155cc',
  white: '#ffffff',
  ruleLine: '#c9a84c',
};

// Fonts
const FONT = {
  regular: 'Helvetica',
  bold: 'Helvetica-Bold',
  italic: 'Helvetica-Oblique',
  boldItalic: 'Helvetica-BoldOblique',
};

function formatDate() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function pdfTimestamp() {
  const now = new Date();
  return now
    .toISOString()
    .replace(/[-:T]/g, '')
    .slice(0, 14);
}

// Extract URLs from text
function extractUrls(text) {
  const urlRegex = /(https?:\/\/[^\s\)\]]+)/g;
  return text.match(urlRegex) || [];
}

// Parse synthesis text into renderable segments
function parseSegments(text) {
  const lines = text.split('\n');
  const segments = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      segments.push({ type: 'blank' });
    } else if (trimmed.startsWith('## ')) {
      segments.push({ type: 'h2', text: trimmed.slice(3) });
    } else if (trimmed.startsWith('### ')) {
      segments.push({ type: 'h3', text: trimmed.slice(4) });
    } else if (trimmed.startsWith('# ')) {
      segments.push({ type: 'h1', text: trimmed.slice(2) });
    } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      segments.push({ type: 'bullet', text: trimmed.slice(2) });
    } else if (/^\d+\.\s/.test(trimmed)) {
      segments.push({ type: 'numbered', text: trimmed });
    } else if (/^(https?:\/\/)/.test(trimmed)) {
      segments.push({ type: 'url', text: trimmed });
    } else if (/^\*\*[^*].+[^*]\*\*$/.test(trimmed)) {
      segments.push({ type: 'bold', text: trimmed.slice(2, -2) });
    } else {
      segments.push({ type: 'paragraph', text: trimmed });
    }
  }
  return segments;
}

// Render a paragraph with inline bold (**text**), italic (*text*), and URLs,
// using justified alignment throughout.
function renderInlineParagraph(doc, text, x, maxWidth) {
  // Split on URLs, **bold**, and *italic* patterns
  const parts = text
    .split(/(https?:\/\/[^\s\)\]>,]+|\*\*[^*]+\*\*|\*[^*]+\*)/g)
    .filter((p) => p !== '');

  if (parts.length === 0) return;

  let isFirst = true;

  // Emit a text segment, setting position only on the first call in the chain
  const emit = (font, color, content, opts) => {
    const fullOpts = { align: 'justify', lineGap: 2, ...opts };
    doc.font(font).fillColor(color);
    if (isFirst) {
      doc.text(content, x, doc.y, { width: maxWidth, ...fullOpts });
      isFirst = false;
    } else {
      doc.text(content, fullOpts);
    }
  };

  let buffer = '';

  const flushBuffer = (continued) => {
    if (!buffer) return;
    emit(FONT.regular, COLORS.darkGray, buffer, { continued });
    buffer = '';
  };

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    // A part "has more" if any subsequent parts are non-empty
    const hasMore = parts.slice(i + 1).some((p) => p.length > 0);

    if (/^https?:\/\//.test(part)) {
      flushBuffer(true);
      emit(FONT.regular, COLORS.blue, part, {
        link: part,
        underline: true,
        continued: hasMore,
      });
    } else if (/^\*\*[^*]+\*\*$/.test(part)) {
      flushBuffer(true);
      emit(FONT.bold, COLORS.darkGray, part.slice(2, -2), { continued: hasMore });
    } else if (/^\*[^*]+\*$/.test(part)) {
      flushBuffer(true);
      emit(FONT.italic, COLORS.darkGray, part.slice(1, -1), { continued: hasMore });
    } else {
      buffer += part;
    }
  }

  // Flush any remaining plain text
  if (buffer) {
    flushBuffer(false);
  } else if (!isFirst) {
    // Close the continued chain cleanly
    doc.text('', { continued: false, align: 'justify' });
  }
}

async function generatePDF(caseDescription, synthesis) {
  return new Promise((resolve, reject) => {
    try {
      const chunks = [];
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 60, bottom: 70, left: 60, right: 60 },
        info: {
          Title: 'Informe de Jurisprudencia Laboral',
          Author: 'Agente de Jurisprudencia IA',
          Subject: 'Derecho Laboral Argentino',
          Creator: 'Agente de Jurisprudencia — SAIJ · CNAT · CSJN',
        },
      });

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
      const leftMargin = doc.page.margins.left;

      // ── PAGE HEADER ──────────────────────────────────────────────────────
      // Background header bar
      doc.rect(0, 0, doc.page.width, 120).fill(COLORS.navy);

      // Main title
      doc
        .font(FONT.bold)
        .fontSize(22)
        .fillColor(COLORS.white)
        .text('INFORME DE JURISPRUDENCIA', leftMargin, 30, { width: pageWidth, align: 'center' });

      // Subtitle
      doc
        .font(FONT.regular)
        .fontSize(12)
        .fillColor(COLORS.gold)
        .text('Derecho Laboral — República Argentina', leftMargin, 60, {
          width: pageWidth,
          align: 'center',
        });

      // Source line
      doc
        .font(FONT.italic)
        .fontSize(9)
        .fillColor(COLORS.white)
        .text('Fuente: Agente de IA — SAIJ · CNAT · CSJN', leftMargin, 85, {
          width: pageWidth,
          align: 'center',
        });

      // Gold rule
      doc.moveDown(0.5);
      doc.y = 130;
      doc
        .moveTo(leftMargin, doc.y)
        .lineTo(leftMargin + pageWidth, doc.y)
        .lineWidth(2)
        .strokeColor(COLORS.gold)
        .stroke();

      doc.moveDown(1);

      // Date and case info box
      const infoBoxY = doc.y;
      doc
        .font(FONT.bold)
        .fontSize(10)
        .fillColor(COLORS.mediumGray)
        .text('Fecha:', leftMargin, infoBoxY);
      doc
        .font(FONT.regular)
        .fontSize(10)
        .fillColor(COLORS.darkGray)
        .text(formatDate(), leftMargin + 45, infoBoxY);

      doc.moveDown(0.8);

      doc
        .font(FONT.bold)
        .fontSize(10)
        .fillColor(COLORS.mediumGray)
        .text('Caso consultado:', leftMargin, doc.y);

      doc.moveDown(0.3);

      doc
        .font(FONT.italic)
        .fontSize(10)
        .fillColor(COLORS.darkGray)
        .text(caseDescription, leftMargin + 10, doc.y, {
          width: pageWidth - 10,
          lineGap: 3,
          align: 'justify',
        });

      doc.moveDown(1);

      // Second rule
      doc
        .moveTo(leftMargin, doc.y)
        .lineTo(leftMargin + pageWidth, doc.y)
        .lineWidth(1)
        .strokeColor(COLORS.ruleLine)
        .stroke();

      doc.moveDown(1.5);

      // ── BODY — FINDINGS ───────────────────────────────────────────────────
      const segments = parseSegments(synthesis);

      for (const seg of segments) {
        // Check if we need a new page (leave room for footer)
        if (doc.y > doc.page.height - doc.page.margins.bottom - 60) {
          doc.addPage();
          doc.moveDown(0.5);
        }

        switch (seg.type) {
          case 'blank':
            doc.moveDown(0.4);
            break;

          case 'h1':
          case 'h2':
            doc.moveDown(0.5);
            doc
              .font(FONT.bold)
              .fontSize(14)
              .fillColor(COLORS.navy)
              .text(seg.text, leftMargin, doc.y, { width: pageWidth, underline: true });
            doc.moveDown(0.4);
            break;

          case 'h3':
            doc.moveDown(0.3);
            doc
              .font(FONT.bold)
              .fontSize(12)
              .fillColor(COLORS.darkGray)
              .text(seg.text, leftMargin, doc.y, { width: pageWidth, align: 'justify' });
            doc.moveDown(0.3);
            break;

          case 'bullet': {
            // Hanging indent: bullet glyph at leftMargin, text indented 14pt
            const bulletIndent = 14;
            const bulletTextX = leftMargin + bulletIndent;
            const bulletTextWidth = pageWidth - bulletIndent;
            const bulletY = doc.y;
            doc
              .font(FONT.regular)
              .fontSize(11)
              .fillColor(COLORS.darkGray)
              .text('•', leftMargin, bulletY, { width: bulletIndent, lineGap: 2 });
            doc.y = bulletY; // reset Y so text starts on same line as bullet
            renderInlineParagraph(doc, seg.text, bulletTextX, bulletTextWidth);
            doc.moveDown(0.25);
            break;
          }

          case 'numbered':
            doc
              .font(FONT.regular)
              .fontSize(11)
              .fillColor(COLORS.darkGray);
            renderInlineParagraph(doc, seg.text, leftMargin + 10, pageWidth - 10);
            doc.moveDown(0.25);
            break;

          case 'url':
            doc
              .font(FONT.regular)
              .fontSize(10)
              .fillColor(COLORS.blue)
              .text(seg.text, leftMargin, doc.y, {
                link: seg.text,
                underline: true,
                width: pageWidth,
              });
            doc.fillColor(COLORS.darkGray);
            doc.moveDown(0.3);
            break;

          case 'bold':
            doc
              .font(FONT.bold)
              .fontSize(11)
              .fillColor(COLORS.darkGray)
              .text(seg.text, leftMargin, doc.y, { width: pageWidth, align: 'justify' });
            doc.moveDown(0.2);
            break;

          case 'paragraph':
          default:
            doc
              .font(FONT.regular)
              .fontSize(11)
              .fillColor(COLORS.darkGray);
            renderInlineParagraph(doc, seg.text, leftMargin, pageWidth);
            doc.moveDown(0.3);
            break;
        }
      }

      // ── FOOTER ────────────────────────────────────────────────────────────
      const totalPages = doc.bufferedPageRange
        ? doc.bufferedPageRange().count
        : 1;

      const range = doc.bufferedPageRange();
      for (let i = 0; i < range.count; i++) {
        doc.switchToPage(range.start + i);

        const footerY = doc.page.height - 50;
        doc
          .moveTo(leftMargin, footerY - 10)
          .lineTo(leftMargin + pageWidth, footerY - 10)
          .lineWidth(0.5)
          .strokeColor(COLORS.lightGray)
          .stroke();

        doc
          .font(FONT.regular)
          .fontSize(8)
          .fillColor(COLORS.lightGray)
          .text(
            `Página ${i + 1} de ${range.count}`,
            leftMargin,
            footerY,
            { width: pageWidth / 2 }
          );

        doc
          .font(FONT.italic)
          .fontSize(8)
          .fillColor(COLORS.lightGray)
          .text(
            'Documento generado para uso profesional — verificar fallos en fuentes originales',
            leftMargin + pageWidth / 2,
            footerY,
            { width: pageWidth / 2, align: 'right' }
          );
      }

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = { generatePDF, pdfTimestamp };

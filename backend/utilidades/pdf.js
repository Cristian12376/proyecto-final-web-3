
import PDFDocument from 'pdfkit';

export function enviarReportePdf(res, { titulo, subtitulo, columnas, filas, nombreArchivo, horizontal = false }) {
  const doc = new PDFDocument({
    size: 'A4',
    layout: horizontal ? 'landscape' : 'portrait',
    margin: 40,
    bufferPages: true,
  });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="${nombreArchivo}"`);
  doc.pipe(res);

  const margen = 40;
  const anchoUtil = doc.page.width - margen * 2;
  const pesoTotal = columnas.reduce((suma, c) => suma + c.ancho, 0);
  const anchos = columnas.map((c) => (c.ancho / pesoTotal) * anchoUtil);
  const limiteInferior = () => doc.page.height - 60;

  doc.fillColor('#e0a030').font('Helvetica-Bold').fontSize(20).text('MICCOS', margen, margen);
  doc.fillColor('#111').fontSize(14).text(titulo);
  doc.fillColor('#666').font('Helvetica').fontSize(9).text(subtitulo || '');
  doc.text(`Generado: ${new Date().toLocaleString('es-BO')}`);
  doc.moveDown(0.8);

  const dibujarCabecera = () => {
    const y = doc.y;
    doc.rect(margen, y, anchoUtil, 20).fill('#e0a030');
    doc.fillColor('#000').font('Helvetica-Bold').fontSize(9);
    let x = margen;
    columnas.forEach((col, i) => {
      doc.text(col.titulo, x + 4, y + 6, { width: anchos[i] - 8, lineBreak: false });
      x += anchos[i];
    });
    doc.y = y + 22;
  };
  dibujarCabecera();

  doc.font('Helvetica').fontSize(8.5);
  filas.forEach((fila, indice) => {
    const textos = columnas.map((c) => String(fila[c.campo] ?? ''));
    const altos = textos.map((t, i) => doc.heightOfString(t, { width: anchos[i] - 8 }));
    const alto = Math.max(...altos, 12) + 8;

    if (doc.y + alto > limiteInferior()) {
      doc.addPage();
      doc.y = margen;
      dibujarCabecera();
      doc.font('Helvetica').fontSize(8.5);
    }

    const y = doc.y;
    if (indice % 2 === 0) doc.rect(margen, y, anchoUtil, alto).fill('#f5f0e4');
    doc.fillColor('#111');
    let x = margen;
    textos.forEach((t, i) => {
      doc.text(t, x + 4, y + 4, { width: anchos[i] - 8 });
      x += anchos[i];
    });
    doc.y = y + alto;
  });

  if (filas.length === 0) {
    doc.fillColor('#666').text('No hay registros para mostrar.', margen, doc.y + 10);
  }

  const rango = doc.bufferedPageRange();
  for (let i = rango.start; i < rango.start + rango.count; i++) {
    doc.switchToPage(i);
    const margenInferior = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    doc.fillColor('#888').fontSize(8).text(
      `Página ${i + 1} de ${rango.count}`,
      0,
      doc.page.height - 30,
      { align: 'center', width: doc.page.width }
    );
    doc.page.margins.bottom = margenInferior;
  }

  doc.end();
}

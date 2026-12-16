// Turns Excel, Word and text files into plain text the AI can read (it reads PDFs itself).
// Excel (.xlsx .xls .ods .csv): every sheet as CSV, through the same SheetJS library the export uses.
// Word (.docx): the text of word/document.xml, paragraphs on their own lines, table cells split by tabs.
import { loadScript } from './export.js';

const MAX_CHARS = 150000; // about 3000 statement rows

export const isSheet = (f) => /\.(xlsx|xlsm|xls|ods|csv)$/i.test(f.name) || /spreadsheet|excel|csv/.test(f.type);
export const isWord = (f) => /\.docx$/i.test(f.name) || /wordprocessingml/.test(f.type);
export const isText = (f) => /\.(txt|tsv)$/i.test(f.name) || f.type === 'text/plain';

export async function fileToText(file) {
  let text = '';
  if (isSheet(file)) {
    await loadScript();
    const X = window.XLSX;
    const wb = X.read(await file.arrayBuffer(), { cellDates: true });
    text = wb.SheetNames.map((n) => `### Sheet: ${n}\n` + X.utils.sheet_to_csv(wb.Sheets[n], { blankrows: false, dateNF: 'yyyy-mm-dd hh:mm' }).trim())
      .filter((s) => s.split('\n').length > 1)
      .join('\n\n');
  } else if (isWord(file)) {
    const xml = await unzipEntry(await file.arrayBuffer(), 'word/document.xml');
    text = xml
      .replace(/<\/w:p>\s*<\/w:tc>/g, '</w:tc>') // a table row stays on one line, cells split by tabs
      .replace(/<\/w:tr>/g, '\n')
      .replace(/<w:tab\/>/g, '\t')
      .replace(/<\/w:tc>/g, '\t')
      .replace(/<\/w:p>/g, '\n')
      .replace(/<w:br[^>]*\/>/g, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  } else {
    text = (await file.text()).trim();
  }
  if (!text) throw new Error('empty');
  return text.length > MAX_CHARS ? text.slice(0, MAX_CHARS) + '\n[… the rest of the file was cut]' : text;
}

// Reads one file out of a .zip (a .docx is a zip) with the browser's own decompressor.
async function unzipEntry(buf, wanted) {
  const v = new DataView(buf);
  // the central directory lists every file with its offset; find it from the end record
  let end = buf.byteLength - 22;
  while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error('not a zip');
  let p = v.getUint32(end + 16, true);
  const count = v.getUint16(end + 10, true);
  const dec = new TextDecoder();
  for (let i = 0; i < count; i++) {
    const method = v.getUint16(p + 10, true);
    const size = v.getUint32(p + 20, true);
    const nameLen = v.getUint16(p + 28, true), extraLen = v.getUint16(p + 30, true), commentLen = v.getUint16(p + 32, true);
    const local = v.getUint32(p + 42, true);
    const name = dec.decode(new Uint8Array(buf, p + 46, nameLen));
    if (name === wanted) {
      const start = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
      const data = new Uint8Array(buf, start, size);
      if (method === 0) return dec.decode(data);
      const out = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return await new Response(out).text();
    }
    p += 46 + nameLen + extraLen + commentLen;
  }
  throw new Error('no text in the file');
}

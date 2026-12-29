import pdfParse from 'pdf-parse';
import * as cheerio from 'cheerio';
import zlib from 'zlib';
import { Document } from '@langchain/core/documents';

export interface DocumentLoadResult {
  document: Document;
  extractedText: string;
  textLength: number;
  preview: string;
}

export class DocumentLoader {
  /**
   * Parses buffer or text input according to file extension or mime type.
   */
  async loadFromBuffer(
    buffer: Buffer,
    filename: string,
    mimeType: string
  ): Promise<DocumentLoadResult> {
    const ext = filename.split('.').pop()?.toLowerCase() || '';
    let extractedText = '';

    if (ext === 'pdf' || mimeType === 'application/pdf') {
      extractedText = await this.parsePdf(buffer);
    } else if (ext === 'html' || ext === 'htm' || mimeType === 'text/html') {
      extractedText = this.parseHtml(buffer.toString('utf-8'));
    } else if (ext === 'md' || ext === 'markdown') {
      extractedText = this.parseMarkdown(buffer.toString('utf-8'));
    } else if (ext === 'docx') {
      extractedText = await this.parseDocx(buffer);
    } else {
      // Default to plain text
      extractedText = buffer.toString('utf-8');
    }

    // Clean whitespace
    const cleanedText = extractedText
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    if (!cleanedText || cleanedText.length === 0) {
      throw new Error('Document contains no extractable text. It may be empty, scanned, or unreadable.');
    }

    const preview = cleanedText.slice(0, 500);

    const doc = new Document({
      pageContent: cleanedText,
      metadata: {
        filename,
        fileType: ext || 'txt',
        fileSizeBytes: buffer.length,
        uploadTimestamp: new Date().toISOString(),
      },
    });

    return {
      document: doc,
      extractedText: cleanedText,
      textLength: cleanedText.length,
      preview,
    };
  }

  private async parsePdf(buffer: Buffer): Promise<string> {
    try {
      const parseFn = typeof pdfParse === 'function' ? pdfParse : (pdfParse as any)?.default;
      if (typeof parseFn !== 'function') {
        throw new Error('pdf-parse module is not executable function');
      }
      const data = await parseFn(buffer);
      return data?.text || '';
    } catch (error) {
      const errorMsg = (error as Error).message || String(error);
      if (errorMsg.includes('no extractable text')) {
        throw error;
      }
      throw new Error(`PDF Parsing Error: ${errorMsg}`);
    }
  }

  private parseHtml(htmlContent: string): string {
    try {
      const $ = cheerio.load(htmlContent);
      $('script, style, noscript, iframe, svg, nav, footer, header').remove();
      const text = $('body').text() || $.text();
      return text.replace(/\s+/g, ' ').trim();
    } catch (error) {
      throw new Error(`HTML Parsing Error: ${(error as Error).message}`);
    }
  }

  private parseMarkdown(mdContent: string): string {
    return mdContent.trim();
  }

  private async parseDocx(buffer: Buffer): Promise<string> {
    // A .docx file is a ZIP archive; the main body text lives in word/document.xml.
    const documentXml = this.extractZipEntry(buffer, 'word/document.xml');
    if (documentXml) {
      return this.extractTextFromWordXml(documentXml);
    }

    // Fallback: scan raw bytes (handles uncompressed/stored XML documents)
    const rawStr = buffer.toString('binary');
    const matches = rawStr.match(/<w:t[^>]*>(.*?)<\/w:t>/g);
    if (matches && matches.length > 0) {
      return matches.map((m) => m.replace(/<[^>]+>/g, '')).join(' ');
    }
    return '';
  }

  /**
   * Minimal ZIP reader (no external deps) that extracts a single entry from a
   * DOCX archive. Supports stored (method 0) and deflate (method 8) entries.
   */
  private extractZipEntry(buffer: Buffer, entryName: string): string | null {
    const EOCD_SIGNATURE = 0x06054b50;
    const CENTRAL_DIR_SIGNATURE = 0x02014b50;
    const LOCAL_HEADER_SIGNATURE = 0x04034b50;

    if (buffer.length < 22) return null;

    // Locate the End Of Central Directory record (scan backwards; comment max 64KB)
    let eocdOffset = -1;
    const minEocdOffset = Math.max(0, buffer.length - 22 - 0xffff);
    for (let i = buffer.length - 22; i >= minEocdOffset; i--) {
      if (buffer.readUInt32LE(i) === EOCD_SIGNATURE) {
        eocdOffset = i;
        break;
      }
    }
    if (eocdOffset === -1) return null;

    const totalEntries = buffer.readUInt16LE(eocdOffset + 10);
    let offset = buffer.readUInt32LE(eocdOffset + 16);

    for (let i = 0; i < totalEntries; i++) {
      if (offset + 46 > buffer.length || buffer.readUInt32LE(offset) !== CENTRAL_DIR_SIGNATURE) {
        return null;
      }

      const compressionMethod = buffer.readUInt16LE(offset + 10);
      const compressedSize = buffer.readUInt32LE(offset + 20);
      const nameLength = buffer.readUInt16LE(offset + 28);
      const extraLength = buffer.readUInt16LE(offset + 30);
      const commentLength = buffer.readUInt16LE(offset + 32);
      const localHeaderOffset = buffer.readUInt32LE(offset + 42);
      const name = buffer.toString('utf-8', offset + 46, offset + 46 + nameLength);

      if (name === entryName) {
        if (
          localHeaderOffset + 30 > buffer.length ||
          buffer.readUInt32LE(localHeaderOffset) !== LOCAL_HEADER_SIGNATURE
        ) {
          return null;
        }
        const localNameLength = buffer.readUInt16LE(localHeaderOffset + 26);
        const localExtraLength = buffer.readUInt16LE(localHeaderOffset + 28);
        const dataStart = localHeaderOffset + 30 + localNameLength + localExtraLength;
        const dataEnd = dataStart + compressedSize;
        if (dataEnd > buffer.length) return null;

        const data = buffer.subarray(dataStart, dataEnd);
        try {
          if (compressionMethod === 0) return data.toString('utf-8');
          if (compressionMethod === 8) return zlib.inflateRawSync(data).toString('utf-8');
        } catch {
          return null;
        }
        return null;
      }

      offset += 46 + nameLength + extraLength + commentLength;
    }

    return null;
  }

  private extractTextFromWordXml(xml: string): string {
    const withBreaks = xml
      .replace(/<w:tab\b[^>]*\/>/g, '\t')
      .replace(/<w:(?:br|cr)\b[^>]*\/>/g, '\n')
      .replace(/<\/w:p>/g, '\n');
    const text = withBreaks.replace(/<[^>]+>/g, '');
    return text
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&amp;/g, '&');
  }
}

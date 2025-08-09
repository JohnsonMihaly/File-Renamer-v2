import pdf from "pdf-parse";
import * as mammoth from "mammoth";
import fs from "fs";

export type ExtractedText = {
  text: string;
  pageTexts?: string[];
  ocrUsed?: boolean;
};

export async function extractText(filePath: string, mime: string): Promise<ExtractedText> {
  const buf = await fs.promises.readFile(filePath);
  if (mime === "application/pdf") {
    const data = await pdf(buf);
    const text = data.text || "";
    const pageTexts = text.split(/\f+/g);
    return { text, pageTexts };
  }
  if (mime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || mime === "application/msword") {
    const { value } = await mammoth.extractRawText({ buffer: buf });
    return { text: value };
  }
  return { text: buf.toString("utf8") };
}

import pdf from "pdf-parse";

export async function parsePdfToMarkdown(url: string): Promise<string> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch PDF from URL: ${response.statusText}`);
    }
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const data = await pdf(buffer);

    // A simple conversion to Markdown. Could be more sophisticated.
    return `# PDF Content\n\n${data.text}`;
  } catch (error) {
    console.error("Error parsing PDF:", error);
    throw new Error("Could not parse PDF content from the provided URL.");
  }
}

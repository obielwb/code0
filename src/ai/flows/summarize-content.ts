"use server";

/**
 * @fileOverview Summarizes content from a given URL (webpage, YouTube video, or PDF).
 *
 * - summarizeContent - A function that accepts a URL and returns a summary of the content.
 * - SummarizeContentInput - The input type for the summarizeContent function, which is a URL string.
 * - SummarizeContentOutput - The return type for the summarizeContent function, which is a summary string.
 */

import { ai } from "@/ai/genkit";
import { z } from "genkit";
import { getWebPageContent } from "@/services/webscrapper";
import { getYoutubeTranscription } from "@/services/youtube-transcriber";
import { parsePdfToMarkdown } from "@/services/pdf-parser";

const SummarizeContentInputSchema = z.object({
  url: z
    .string()
    .describe(
      "The URL of the content to summarize (webpage, YouTube video, or PDF)."
    ),
  content: z
    .string()
    .optional()
    .describe("The content extracted from the URL to summarize."),
});
export type SummarizeContentInput = z.infer<typeof SummarizeContentInputSchema>;

const SummarizeContentOutputSchema = z.object({
  summary: z
    .string()
    .describe("A concise summary of the content from the given URL."),
});
export type SummarizeContentOutput = z.infer<
  typeof SummarizeContentOutputSchema
>;

export async function summarizeContent(
  input: SummarizeContentInput
): Promise<SummarizeContentOutput> {
  return summarizeContentFlow(input);
}

const summarizeContentPrompt = ai.definePrompt({
  name: "summarizeContentPrompt",
  input: { schema: SummarizeContentInputSchema },
  output: { schema: SummarizeContentOutputSchema },
  prompt: `Summarize the following content:\n\n{{content}}`,
});

const summarizeContentFlow = ai.defineFlow(
  {
    name: "summarizeContentFlow",
    inputSchema: SummarizeContentInputSchema,
    outputSchema: SummarizeContentOutputSchema,
  },
  async (input) => {
    let content = "";
    if (input.url.includes("youtube.com")) {
      content = await getYoutubeTranscription(input.url);
    } else if (input.url.endsWith(".pdf")) {
      content = await parsePdfToMarkdown(input.url);
    } else {
      content = await getWebPageContent(input.url);
    }

    const { output } = await summarizeContentPrompt({
      content: content,
      url: input.url,
    });
    return output!;
  }
);

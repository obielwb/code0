"use server";
/**
 * @fileOverview Summarizes content from a given URL (webpage, YouTube video, or PDF).
 *
 * - summarizeContent - A function that accepts a URL and returns a summary of the content.
 * - SummarizeContentInput - The input type for the summarizeContent function, which is a URL string.
 * - SummarizeContentOutput - The return type for the summarizeContent function, which is a summary string.
 */
import { generateObject } from "ai";
import { openai } from "@ai-sdk/openai"; // or your preferred provider
import { z } from "zod";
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
  let content = "";

  // Extract content based on URL type
  if (input.content) {
    content = input.content;
  } else if (input.url.includes("youtube.com")) {
    content = await getYoutubeTranscription(input.url);
  } else if (input.url.endsWith(".pdf")) {
    content = ""; //await parsePdfToMarkdown(input.url) ;
  } else {
    content = await getWebPageContent(input.url);
  }

  // Generate summary using AI SDK
  const { object } = await generateObject({
    model: openai("gpt-4-turbo"), // or your preferred model
    schema: SummarizeContentOutputSchema,
    prompt: `Summarize the following content in a concise and informative way:

URL: ${input.url}

Content:
${content}`,
  });

  return object;
}

// Server action for Next.js
export async function getSummary(url: string) {
  try {
    if (!url) {
      return { error: "URL is required." };
    }

    // Validate URL format
    try {
      new URL(url);
    } catch (_) {
      return {
        error:
          "Invalid URL provided. Please enter a full URL including http(s)://",
      };
    }

    const result = await summarizeContent({ url });
    return { summary: result.summary };
  } catch (e) {
    const error = e instanceof Error ? e : new Error(String(e));
    console.error("Summarization failed:", error);

    let errorMessage =
      "Failed to summarize content. Please check the URL and try again.";

    if (error.message.includes("permission")) {
      errorMessage =
        "Could not access the content at the URL. It might be private or protected.";
    } else if (error.message.includes("fetch")) {
      errorMessage =
        "There was a problem fetching the URL. Please ensure it is accessible.";
    }

    return { error: errorMessage };
  }
}

"use server";

import { summarizeContent } from "@/ai/flows/summarize-content";

export async function getSummary(url: string) {
  try {
    if (!url) {
      return { error: "URL is required." };
    }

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

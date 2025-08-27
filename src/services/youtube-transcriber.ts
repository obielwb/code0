// src/services/youtube-transcriber.ts

// Import the new centralized logic function
import { getTranscript } from "@/lib/youtube";

// This is a service that calls our core transcription logic.
export async function getYoutubeTranscription(url: string): Promise<string> {
  try {
    // No more fetch! Just call the function directly.
    const transcriptParts = await getTranscript(url);

    // Join the text parts into a single string
    const fullTranscript = transcriptParts.map((item) => item.text).join(" ");
    return fullTranscript;
  } catch (err: unknown) {
    const error = err instanceof Error ? err : new Error(String(err));
    console.error("Failed to get YouTube transcription:", error.message);
    // Re-throw a user-friendly error to be caught by the Server Action
    throw new Error(`Failed to get YouTube transcription: ${error.message}`);
  }
}

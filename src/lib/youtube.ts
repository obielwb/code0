// src/lib/youtube.ts

import { YoutubeTranscript } from "youtube-transcript";

// Define the shape of a single transcript item
export interface TranscriptItem {
  text: string;
  duration: number;
  offset: number;
}

// Regular expression to extract the video ID
const YOUTUBE_ID_REGEX =
  /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;

function extractVideoId(url: string): string | null {
  const match = url.match(YOUTUBE_ID_REGEX);
  return match ? match[1] : null;
}

/**
 * Fetches and processes the transcript for a given YouTube URL.
 * This is the core logic that can be used by both API Routes and Server Actions.
 */
export async function getTranscript(url: string): Promise<TranscriptItem[]> {
  const videoId = extractVideoId(url);

  if (!videoId) {
    throw new Error("Invalid YouTube URL provided.");
  }

  try {
    const transcript = await YoutubeTranscript.fetchTranscript(videoId);

    if (!transcript || transcript.length === 0) {
      throw new Error("No transcript found for this video.");
    }

    return transcript as TranscriptItem[];
  } catch (error) {
    console.error("Internal transcript fetching error:", error);
    if (
      error instanceof Error &&
      error.message.includes("subtitles are disabled")
    ) {
      throw new Error("Subtitles are disabled for this video.");
    }
    throw new Error("Failed to fetch transcript from YouTube.");
  }
}

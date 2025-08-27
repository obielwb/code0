// Option 3: Using pdfjs-dist (Most reliable, used by Mozilla Firefox)
// import * as pdfjsLib from "pdfjs-dist";

// // Set up the worker (important for Node.js)
// if (typeof window === "undefined") {
//   const pdfjsWorker = require("pdfjs-dist/build/pdf.worker.entry");
//   pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;
// }

export async function parsePdfToMarkdown(url: string) {
  // try {
  //   const response = await fetch(url);
  //   if (!response.ok) {
  //     throw new Error(`Failed to fetch PDF from URL: ${response.statusText}`);
  //   }
  //   const arrayBuffer = await response.arrayBuffer();
  //   const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  //   const pdf = await loadingTask.promise;
  //   let markdownContent = "# PDF Content\n\n";
  //   for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
  //     const page = await pdf.getPage(pageNum);
  //     const textContent = await page.getTextContent();
  //     markdownContent += `## Page ${pageNum}\n\n`;
  //     // Process text items and maintain some structure
  //     let pageText = "";
  //     let lastY = -1;
  //     textContent.items.forEach((item: any) => {
  //       if (item.str) {
  //         // Check if we're on a new line
  //         if (lastY !== -1 && Math.abs(item.transform[5] - lastY) > 5) {
  //           pageText += "\n";
  //         }
  //         pageText += item.str + " ";
  //         lastY = item.transform[5];
  //       }
  //     });
  //     // Clean up the text and add to markdown
  //     const cleanedText = pageText.replace(/\s+/g, " ").trim();
  //     if (cleanedText) {
  //       markdownContent += cleanedText + "\n\n";
  //     }
  //   }
  //   return markdownContent;
  // } catch (error) {
  //   console.error("Error parsing PDF with pdf.js:", error);
  //   throw new Error("Could not parse PDF content from the provided URL.");
  //}
}

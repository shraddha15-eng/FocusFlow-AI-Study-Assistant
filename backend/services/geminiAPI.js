import { GoogleGenAI } from "@google/genai";
import { YoutubeTranscript } from "youtube-transcript";

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY,
});

export async function SummarizeYTvideo(videoURL) {
    
    try {
        if (!videoURL) {
            throw new Error("Missing required parameter: videoURL");
        }
         const transcript = await YoutubeTranscript.fetchTranscript(videoURL);

        const transcriptText = transcript
            .map(item => item.text)
            .join(" ");
        const prompt = `
Summarize this transcript.

transcript: ${transcriptText}

Generate:
{
  "title":"Concise title",
  "overview":"3-4 sentence overview",
  "keyPoints":[
    "point 1",
    "point 2",
    "point 3",
    "point 4",
    "point 5",
    "point 6"
  ],
  "topics":[
    "tag1",
    "tag2",
    "tag3",
    "tag4",
    "tag5"
  ]
}

Return ONLY valid JSON.
`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        console.log("Raw Gemini Response:", response);
        console.log(response.text);
        const cleanedText = response.text
        .replace(/```json\s*/i, '')
        .replace(/```/g, '')
        .trim();
        return JSON.parse(cleanedText);
    } catch (error) {
        console.error("Video Summary Error:", error);
        throw error;
    }
}



export async function SummarizeText(prompt) {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents:prompt,
        });
        console.log("Raw Gemini Response:", response);
        console.log(response.text);
        const cleanedText = response.text
        .replace(/```json\s*/i, '')
        .replace(/```/g, '')
        .trim();
        return JSON.parse(cleanedText);
    } 
    catch (error) {
        console.error("Error summarizing text:", error);
        throw error;
    }
}


export async function GenerateQuiz(prompt) {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents:prompt,
        });
        console.log("Raw Gemini Response:", response);
        console.log(response.text);
        const cleanedText = response.text
        .replace(/```json\s*/i, '')
        .replace(/```/g, '')
        .trim();
        return JSON.parse(cleanedText);
    } 
    catch (error) {
        console.error("Error summarizing text:", error);
        throw error;
    }
}
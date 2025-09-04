import { GoogleGenAI } from "@google/genai";
import { AspectRatio, Duration, VideoQuality } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const pollOperation = async <T,>(operation: any): Promise<T> => {
    let result = operation;
    while (!result.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        result = await ai.operations.getVideosOperation({ operation: result });
    }
    if(result.error) {
        throw new Error(`Video generation failed: ${result.error.message}`);
    }
    return result.response;
};

export const generateVideo = async (
    prompt: string,
    imageBase64: string,
    mimeType: string,
    aspectRatio: AspectRatio,
    duration: Duration,
    quality: VideoQuality
): Promise<Blob> => {
    try {
        const apiQuality = quality === '1080p' ? 'high' : 'standard';

        let initialOperation = await ai.models.generateVideos({
            model: 'veo-2.0-generate-001',
            prompt,
            image: {
                imageBytes: imageBase64,
                mimeType,
            },
            config: {
                numberOfVideos: 1,
                aspectRatio,
                // FIX: The `duration` and `quality` parameters should be inside the `config` object.
                duration: `${duration}s`,
                quality: apiQuality,
            }
        });

        const videoResponse = await pollOperation<any>(initialOperation);

        const downloadLink = videoResponse?.generatedVideos?.[0]?.video?.uri;

        if (!downloadLink) {
            throw new Error("Failed to get video download link from API response.");
        }

        const videoFetchResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        
        if (!videoFetchResponse.ok) {
            throw new Error(`Failed to download video file. Status: ${videoFetchResponse.status}`);
        }

        const videoBlob = await videoFetchResponse.blob();
        return videoBlob;

    } catch (error) {
        console.error("Error generating video:", error);
        if (error instanceof Error) {
            throw new Error(`Gemini API Error: ${error.message}`);
        }
        throw new Error("An unknown error occurred during video generation.");
    }
};
import { GoogleGenAI } from "@google/genai";
import type { SpeakableAircraftDetails } from '../types';

// Per guidelines, assume process.env.API_KEY is available.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Gets fully expanded, speakable aircraft details from Gemini using Google Search.
 * @param callsign - The aircraft's callsign.
 * @returns A promise that resolves to the aircraft's speakable details.
 */
export async function getAircraftDetails(callsign: string): Promise<SpeakableAircraftDetails> {
  const prompt = `You are a flight information assistant for a voice-activated speaker. For the flight with callsign "${callsign}", use your search capabilities to find its details. Then provide the information in a format that is ready to be spoken aloud.

Provide the following information on separate lines, following the format exactly:
SPEAKABLE_CALLSIGN: [e.g., "American 546" for AAL546, "Frontier 2069" for FFT2069]
SPEAKABLE_MODEL: [e.g., "Boeing seven thirty seven" for B737, "A three nineteen" for A319, "Boeing triple seven" for B777]
SPEAKABLE_ORIGIN: [e.g., "San Antonio" for SAT, "Houston" for HOU]
SPEAKABLE_DESTINATION: [e.g., "Atlanta" for ATL]
RAW_ORIGIN_IATA: [e.g., SAT]
RAW_DESTINATION_IATA: [e.g., ATL]

If any piece of information cannot be found, use the value "Unknown".
Do not include any other text, labels, or explanations. Only provide the key-value pairs as specified.`;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }],
        }
    });

    const text = response.text?.trim();
    if (!text) {
        throw new Error("Gemini returned an empty response.");
    }
    
    // Parse the structured text response
    const details: SpeakableAircraftDetails = {
      speakableCallsign: callsign,
      speakableModel: 'an unknown model',
      speakableOrigin: 'an unknown location',
      speakableDestination: 'an unknown location',
      rawOrigin: 'Unknown',
      rawDestination: 'Unknown'
    };

    const lines = text.split('\n');
    for (const line of lines) {
       const separatorIndex = line.indexOf(':');
       if (separatorIndex === -1) continue;

       const key = line.substring(0, separatorIndex).trim();
       const value = line.substring(separatorIndex + 1).trim();

      if (value && value !== 'Unknown' && !value.startsWith('[')) {
          switch(key) {
              case 'SPEAKABLE_CALLSIGN':
                  details.speakableCallsign = value;
                  break;
              case 'SPEAKABLE_MODEL':
                  details.speakableModel = value;
                  break;
              case 'SPEAKABLE_ORIGIN':
                  details.speakableOrigin = value;
                  break;
              case 'SPEAKABLE_DESTINATION':
                  details.speakableDestination = value;
                  break;
              case 'RAW_ORIGIN_IATA':
                  details.rawOrigin = value.toUpperCase();
                  break;
              case 'RAW_DESTINATION_IATA':
                  details.rawDestination = value.toUpperCase();
                  break;
          }
      }
    }

    return details;

  } catch (error) {
    console.error(`Error fetching aircraft details from Gemini for callsign ${callsign}:`, error);
    // Return a default object so the app doesn't crash
    return {
      speakableCallsign: callsign,
      speakableModel: 'an unknown model',
      speakableOrigin: 'an unknown location',
      speakableDestination: 'an unknown location',
      rawOrigin: 'Unknown',
      rawDestination: 'Unknown'
    };
  }
}
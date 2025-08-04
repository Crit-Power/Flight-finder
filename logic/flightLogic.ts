import { DFW_AIRPORT_IATA } from '../constants';
import { getAircraftDetails } from '../services/geminiService';
import { fetchClosestAircraftState } from '../services/openskyService';

/**
 * This function contains the core logic for the application. It finds the nearest aircraft,
 * gets its details, and formats a speakable string.
 * It's designed to be portable and can be deployed as a serverless function (e.g., for a
 * Google Assistant Action webhook).
 * @returns A promise that resolves to the final, speakable output string.
 */
export async function getOverheadAircraftInfo(): Promise<string> {
    try {
        // Step 1: Find the closest aircraft
        const { callsign } = await fetchClosestAircraftState();
        if (!callsign) {
            throw new Error("Closest aircraft found, but it has no callsign.");
        }

        // Step 2: Get all speakable details from Gemini
        const details = await getAircraftDetails(callsign);

        // Step 3: Process flight route information into a natural phrase.
        let text = `The aircraft overhead is ${details.speakableCallsign}, a ${details.speakableModel}.`;

        const knownOrigin = details.rawOrigin !== 'UNKNOWN';
        const knownDestination = details.rawDestination !== 'UNKNOWN';

        if (knownOrigin && details.rawOrigin === DFW_AIRPORT_IATA && knownDestination && details.rawDestination === DFW_AIRPORT_IATA) {
            text += " It is a local DFW flight.";
        } else if (knownDestination && details.rawDestination !== DFW_AIRPORT_IATA) {
            text += ` It is heading to ${details.speakableDestination}.`;
        } else if (knownOrigin && details.rawOrigin !== DFW_AIRPORT_IATA) {
            text += ` It is coming from ${details.speakableOrigin}.`;
        } else if (knownDestination) { // Destination is known and must be DFW
            text += ` It is heading to ${details.speakableDestination}.`;
        } else if (knownOrigin) { // Origin is known and must be DFW
            text += ` It is coming from ${details.speakableOrigin}.`;
        } else {
            text += " Its route could not be determined."
        }
        
        return text;

    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        console.error(err);

        // All paths lead to a speakable output.
        if (
            errorMessage.includes('No aircraft found') ||
            errorMessage.includes('No airborne aircraft') ||
            errorMessage.includes('Could not determine the closest aircraft')
        ) {
            return "There are no aircraft flying directly overhead at the moment.";
        } else {
            // Provide a generic, voice-friendly error message for other issues.
            return "I'm sorry, something went wrong while trying to find a plane. Please try again later.";
        }
    }
}

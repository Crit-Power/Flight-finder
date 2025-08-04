
import { getOverheadAircraftInfo } from '../logic/flightLogic';

/**
 * This is a Vercel Serverless Function, which acts as our public API endpoint.
 * It will be accessible at a URL like /api/get-flight-info after deployment.
 * @param request - The incoming request object from Vercel.
 * @param response - The response object to send back.
 */
export default async function handler(
  request: any, // Vercel provides the request object
  response: any, // Vercel provides the response object
) {
  // Set CORS headers to allow requests from any origin.
  // This is a good practice for public APIs.
  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  // Handle the browser's preflight request for CORS.
  if (request.method === 'OPTIONS') {
    return response.status(200).end();
  }

  // This endpoint should only accept GET requests.
  if (request.method !== 'GET') {
    response.setHeader('Allow', ['GET']);
    return response.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    // We call the main logic function that does all the work.
    const speakableText = await getOverheadAircraftInfo();
    
    // We send the result back in a JSON format.
    // Google Assistant will read the value of the `speakableText` key.
    response.status(200).json({ speakableText });
  } catch (error) {
    // If any unexpected error happens, log it and send a generic error message.
    console.error("Error in API handler:", error);
    response.status(500).json({ error: 'An internal server error occurred.' });
  }
}

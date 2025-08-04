
import { TARGET_LAT, TARGET_LON } from '../constants';
import type { OpenSkyStateVector } from '../types';

const OPENSKY_API_URL = 'https://opensky-network.org/api';

/**
 * Calculates the Haversine distance between two geographic coordinates.
 * @returns The distance in kilometers.
 */
function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the Earth in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Fetches the state of the aircraft closest to the target coordinates.
 * @returns A promise resolving to the ICAO24 address and callsign of the closest aircraft.
 */
export async function fetchClosestAircraftState(): Promise<{ icao24: string; callsign: string }> {
  // Bounding box for flights within earshot (approx. 50km x 50km area).
  const radius = 0.25;
  const latMin = TARGET_LAT - radius;
  const latMax = TARGET_LAT + radius;
  const lonMin = TARGET_LON - radius;
  const lonMax = TARGET_LON + radius;

  const url = `${OPENSKY_API_URL}/states/all?lamin=${latMin}&lomin=${lonMin}&lamax=${latMax}&lomax=${lonMax}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to fetch data from OpenSky Network.');
  }

  const data: { time: number; states: OpenSkyStateVector[] | null } = await response.json();

  if (!data.states || data.states.length === 0) {
    throw new Error('No aircraft found in the specified area.');
  }

  const airborneAircraft = data.states.filter(
    (s) => !s[8] && s[5] && s[6] && s[1]
  );

  if (airborneAircraft.length === 0) {
    throw new Error('No airborne aircraft found overhead.');
  }

  let closestAircraft: OpenSkyStateVector | null = null;
  let minDistance = Infinity;

  for (const state of airborneAircraft) {
    const lat = state[6] as number;
    const lon = state[5] as number;
    const distance = haversineDistance(TARGET_LAT, TARGET_LON, lat, lon);
    if (distance < minDistance) {
      minDistance = distance;
      closestAircraft = state;
    }
  }

  if (!closestAircraft) {
    throw new Error('Could not determine the closest aircraft.');
  }

  return {
    icao24: closestAircraft[0],
    callsign: (closestAircraft[1] as string).trim(),
  };
}

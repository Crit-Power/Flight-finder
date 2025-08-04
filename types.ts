
// Represents a single aircraft's state vector from the OpenSky API /states/all endpoint
export type OpenSkyStateVector = [
  string, // icao24
  string | null, // callsign
  string, // origin_country
  number | null, // time_position
  number, // last_contact
  number | null, // longitude
  number | null, // latitude
  number | null, // baro_altitude
  boolean, // on_ground
  number | null, // velocity
  number | null, // true_track
  number | null, // vertical_rate
  number[] | null, // sensors
  number | null, // geo_altitude
  string | null, // squawk
  boolean, // spi
  number, // position_source
  number, // category
];

// The structured, voice-friendly details for an aircraft, fetched by Gemini.
export interface SpeakableAircraftDetails {
  speakableCallsign: string;
  speakableModel: string;
  speakableOrigin: string;
  speakableDestination: string;
  rawOrigin: string; // IATA code, e.g., 'DFW'
  rawDestination: string; // IATA code, e.g., 'JFK'
}
// Central place for backend URL and other config.
// Change API_BASE_URL when switching between local dev and deployed backend.

// IMPORTANT: replace 10.2.24.212 with your laptop's WiFi IP if it changes.
// Your phone reaches the backend over this address on the local network.
export const API_BASE_URL = "http://10.166.11.218:3001";

// Request timeout in milliseconds. Prevents requests from hanging forever
// if the backend is unreachable.
export const REQUEST_TIMEOUT = 10000;

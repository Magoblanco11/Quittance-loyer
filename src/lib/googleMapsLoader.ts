import { Loader } from '@googlemaps/js-api-loader';

let loadingPromise: Promise<void> | null = null;

/**
 * Singleton Google Maps loader — ensures the API is loaded exactly once,
 * even when called concurrently from multiple components.
 */
export const loadGoogleMaps = (apiKey: string): Promise<void> => {
  if (window.google?.maps) return Promise.resolve();

  if (!loadingPromise) {
    const loader = new Loader({
      apiKey,
      version: 'weekly',
      libraries: ['places', 'maps'],
    });
    loadingPromise = loader.load().then(() => {
      // resolved — google.maps is now available globally
    });
  }

  return loadingPromise;
};

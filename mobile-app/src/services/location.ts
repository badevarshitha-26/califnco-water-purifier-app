import type { DeliveryAddress } from '../data/types';

/**
 * Free Geocoding via Geoapify (if key provided) or OpenStreetMap Nominatim (₹0, no credit card).
 */
export async function searchAddressFree(query: string): Promise<DeliveryAddress[]> {
  if (!query.trim()) return [];
  const geoapifyKey = process.env.EXPO_PUBLIC_GEOAPIFY_API_KEY;

  try {
    if (geoapifyKey) {
      const url = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(
        query
      )}&filter=countrycode:in&limit=5&apiKey=${geoapifyKey}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        return (data.features || []).map((f: any) => ({
          fullAddress: f.properties.formatted || query,
          city: f.properties.city || f.properties.county || 'Hyderabad',
          state: f.properties.state || 'Telangana',
          pincode: f.properties.postcode || '500081',
          lat: Number(f.properties.lat) || 17.4483,
          lng: Number(f.properties.lon) || 78.3915,
        }));
      }
    }

    const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=in&limit=5&q=${encodeURIComponent(
      query
    )}`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'CalifncoWaterPurifierApp/1.0' },
    });
    if (!res.ok) return [];
    const items = await res.json();
    return items.map((item: any) => ({
      fullAddress: item.display_name,
      city:
        item.address?.city ||
        item.address?.town ||
        item.address?.state_district ||
        'Hyderabad',
      state: item.address?.state || 'India',
      pincode: item.address?.postcode || '500081',
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon),
    }));
  } catch {
    return [];
  }
}

export async function reverseGeocodeFree(
  lat: number,
  lng: number
): Promise<DeliveryAddress> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'CalifncoWaterPurifierApp/1.0' },
    });
    if (res.ok) {
      const data = await res.json();
      return {
        fullAddress:
          data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
        city:
          data.address?.city ||
          data.address?.town ||
          data.address?.suburb ||
          'Hyderabad',
        state: data.address?.state || 'Telangana',
        pincode: data.address?.postcode || '500081',
        lat,
        lng,
      };
    }
  } catch {
    // Fallback to coordinates
  }

  return {
    fullAddress: `Pinned Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
    city: 'Hyderabad',
    state: 'Telangana',
    pincode: '500081',
    lat,
    lng,
  };
}

export const processAddress = async (address) => {
  try {
    if (!address || address.trim() === "") {
      const err = new Error("Missing or empty address");
      err.status = 400;
      throw err;
    }

    // Normalize input
    const normalizedAddress = normalizeAddress(address);

    // ================================
    // 1. Geocoding API
    // ================================
    const geoUrl =
      `https://portal.spatial.nsw.gov.au/server/rest/services/NSW_Geocoded_Addressing_Theme/FeatureServer/1/query` +
      `?where=address='${normalizedAddress}'&outFields=*&f=geojson`;

    const geoRes = await fetch(geoUrl);
    const geoData = await geoRes.json();

    if (!geoData.features || geoData.features.length === 0) {
      const err = new Error("Address not found");
      err.status = 404;
      throw err;
    }

    const coordinates = geoData.features[0]?.geometry?.coordinates;

    if (!Array.isArray(coordinates) || coordinates.length < 2) {
      const err = new Error("Invalid geocoding response");
      err.status = 500;
      throw err;
    }

    const [longitude, latitude] = coordinates;

    // ================================
    // 2. Boundary API
    // ================================
    const boundaryUrl =
      `https://portal.spatial.nsw.gov.au/server/rest/services/NSW_Administrative_Boundaries_Theme/FeatureServer/4/query` +
      `?geometry=${longitude},${latitude}` +
      `&geometryType=esriGeometryPoint` +
      `&inSR=4326` +
      `&spatialRel=esriSpatialRelIntersects` +
      `&outFields=*` +
      `&returnGeometry=false&f=geojson`;

    const boundaryRes = await fetch(boundaryUrl);
    const boundaryData = await boundaryRes.json();

    const props = boundaryData.features?.[0]?.properties || {};

    return {
      location: { latitude, longitude },
      suburb: props.locality || props.suburb || null,
      stateElectoralDistrict: props.districtname || null,
    };

  } catch (err) {
    throw err;
  }
};

// ================================
// Helper: Normalize Address
// ================================
const normalizeAddress = (address) => {
  return address
    .replace(/\//g, " ")
    .replace(/,/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
};
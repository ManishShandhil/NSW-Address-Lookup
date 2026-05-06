export const handler = async (event) => {
    try {
        /*const body = event.body ? JSON.parse(event.body) : {};
        const address = body.address;*/

        const address =
            event.body
                ? JSON.parse(event.body)?.address
                : event.queryStringParameters?.address;

        // 1. Validate input
        if (!address || address.trim() === "") {
            return response(400, { error: "Missing or empty 'address' parameter" });
        }

        // 2. Call Geocoding API
        const geoUrl =
            `https://portal.spatial.nsw.gov.au/server/rest/services/NSW_Geocoded_Addressing_Theme/FeatureServer/1/query` +
            `?where=address='${address.toUpperCase()}'&outFields=*&f=geojson`;

        const geoRes = await fetch(geoUrl);
        const geoData = await geoRes.json();

        if (!geoData.features?.length) {
            return response(404, { error: "Address not found" });
        }

        const coords = geoData.features[0].geometry.coordinates;
        if (!coords || coords.length < 2) {
            return response(404, { error: "Invalid geocoding response" });
        }
        const [longitude, latitude] = coords;

        // 3. Call Administrative Boundaries API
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

        const feature = boundaryData.features?.[0];

        const stateElectoralDistrict =
            feature?.properties?.districtname || null;

        // suburb may not always exist in this layer
        const suburb =
            feature?.properties?.locality ||
            feature?.properties?.suburb ||
            null;

        return response(200, {
            location: { latitude, longitude },
            suburb,
            stateElectoralDistrict
        });

    } catch (err) {
        console.error(err);
        return response(500, { error: "Internal server error" });
    }
};

// Helper function
const response = (statusCode, body) => ({
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
});
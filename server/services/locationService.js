exports.getCoordinates = async (cityName) => {
  const apiKey = process.env.ORS_API_KEY;
  console.log("ORS KEY LENGTH:", apiKey?.length);
  if (!apiKey) throw new Error("ORS_API_KEY not found. Check server/.env");

  // Geocoding - must use Authorization header for newer JWT-style keys
  const url = `https://api.openrouteservice.org/geocode/search?text=${encodeURIComponent(cityName)}&size=1`;
  
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Authorization': apiKey,
      'Accept': 'application/json'
    }
  });
  
  if (!response.ok) {
    const errorBody = await response.text();
    console.error("Geocoding error response:", response.status, errorBody);
    throw new Error(`Geocoding failed for city ${cityName}: ${response.status} ${response.statusText}`);
  }
  
  const data = await response.json();
  if (!data.features || data.features.length === 0) {
    throw new Error(`Coordinates not found for city: ${cityName}`);
  }

  const [longitude, latitude] = data.features[0].geometry.coordinates;
  console.log(`Resolved ${cityName} -> lat: ${latitude}, lng: ${longitude}`);
  return { latitude, longitude };
};

exports.getDistance = async (originCity, destinationCity) => {
  const apiKey = process.env.ORS_API_KEY;
  if (!apiKey) throw new Error("ORS_API_KEY not found. Check server/.env");

  // Step 1 & 2: Convert city names to coordinates
  const originCoords = await exports.getCoordinates(originCity);
  const destCoords = await exports.getCoordinates(destinationCity);

  // Step 3: Call directions API using POST with Authorization header
  const requestBody = {
    coordinates: [
      [originCoords.longitude, originCoords.latitude],
      [destCoords.longitude, destCoords.latitude]
    ]
  };

  const response = await fetch("https://api.openrouteservice.org/v2/directions/driving-car", {
    method: 'POST',
    headers: {
      'Authorization': apiKey,
      'Content-Type': 'application/json; charset=utf-8',
      'Accept': 'application/json'
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error("Directions error response:", response.status, errorBody);
    throw new Error(`Directions calculation failed: ${response.status} ${response.statusText}`);
  }
  
  const data = await response.json();
  if (!data.routes || data.routes.length === 0) {
    throw new Error('Distance mapping could not construct a route.');
  }

  const summary = data.routes[0].summary;
  const distanceValue = summary.distance; 
  const durationValue = summary.duration; 

  const distanceText = `${Math.round(distanceValue / 1000)} km`;
  
  const hours = Math.floor(durationValue / 3600);
  const mins = Math.round((durationValue % 3600) / 60);
  let durationText = `${hours} hours`;
  if (mins > 0) durationText += ` ${mins} mins`;
  if (hours === 0) durationText = `${mins} mins`; 

  return {
    distanceText,
    distanceValue,
    durationText
  };
};

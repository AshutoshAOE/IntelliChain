import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Tooltip, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons in React Leaflet with Vite
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import iconRetina from 'leaflet/dist/images/marker-icon-2x.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconRetinaUrl: iconRetina,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const ChangeView = ({ center, bounds }) => {
  const map = useMap();
  useEffect(() => {
    if (bounds && bounds.isValid()) {
      map.fitBounds(bounds, { padding: [50, 50] });
    } else if (center) {
      map.setView(center, 6);
    }
  }, [center, bounds, map]);
  return null;
};

const RouteMap = ({ allocations, destination, destinationCoordinates }) => {
  if (!allocations || allocations.length === 0 || !destinationCoordinates) return null;

  // Process valid warehouse markers
  const markers = allocations
    .filter(alloc => alloc.coordinates)
    .map(alloc => ({
      name: alloc.warehouse,
      position: alloc.coordinates
    }));

  if (markers.length === 0) return null;

  const destCoords = destinationCoordinates;
  const bounds = L.latLngBounds([destCoords]);
  markers.forEach(m => bounds.extend(m.position));

  return (
    <div className="card" style={{ padding: '0', marginTop: '1rem', height: '400px', width: '100%', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
      <MapContainer center={destCoords} zoom={5} style={{ height: '100%', width: '100%' }} zoomControl={true}>
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution="&copy; <a href='https://carto.com/'>CARTO</a>"
        />
        <ChangeView bounds={bounds} />

        {/* Destination Marker */}
        <Marker position={destCoords}>
          <Tooltip direction="top" offset={[0, -40]} opacity={1}>{destination} (Destination)</Tooltip>
        </Marker>

        {/* Warehouse Markers and Polylines */}
        {markers.map((marker, idx) => (
          <React.Fragment key={idx}>
            <Marker position={marker.position}>
              <Tooltip direction="bottom" offset={[0, 10]} opacity={1}>{marker.name} (Warehouse)</Tooltip>
            </Marker>
            <Polyline 
              positions={[marker.position, destCoords]} 
              color="#60a5fa" 
              weight={3} 
              dashArray="5, 10" 
            />
          </React.Fragment>
        ))}
      </MapContainer>
    </div>
  );
};

export default RouteMap;

import React from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default marker icon 
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png')
});

const indiaCenter = [22.5937, 78.9629]; // Lat, Lng

function LocationMarker({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng);
    },
  });
  return null;
}

const StationMap = ({ onStationCreate }) => {
  return (
    <div style={{ height: "400px", borderRadius: "12px", margin: "2rem 0" }}>
      <MapContainer
        center={indiaCenter}
        zoom={5}
        style={{ height: "100%", width: "100%", borderRadius: "12px" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/">OSM</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <LocationMarker
          onMapClick={(latlng) =>
            onStationCreate(latlng.lat, latlng.lng)
          }
        />
      </MapContainer>
      <div style={{textAlign: "center", marginTop: "1rem", color: "#444"}}>
        🗺️ Click anywhere on the map to add a station/prediction!
      </div>
    </div>
  );
};

export default StationMap;

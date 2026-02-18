import React, { useEffect, useState } from "react";
import StationForm from "./components/StationForm";
import StationsList from "./components/StationsList";
import PredictionsList from "./components/PredictionsList";
import StationMap from "./components/StationMap";
import Dashboard from "./components/Dashboard";
import './App.css';

const API_URL = "http://localhost:3000/api/stations";
const PREDICTIONS_API_URL = "http://localhost:3000/api/predictions";

function App() {
  // USER LOCATION PREDICTION --------------------------
  const [userLocation, setUserLocation] = useState(null);
  const [userPrediction, setUserPrediction] = useState(null);
  // ---------------------------------------------------
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stations, setStations] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch data on component mount
  useEffect(() => {
    fetchStations();
    fetchPredictions();
  }, []);

  // USER LOCATION PREDICTION: Request geolocation
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.warn("Location access denied or unavailable.", error);
        }
      );
    }
  }, []);

  // USER LOCATION PREDICTION: Fetch prediction when location available
  useEffect(() => {
    if (userLocation) {
      fetch(`http://localhost:3000/api/predictions/by-location`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          latitude: userLocation.lat,
          longitude: userLocation.lng,
        })
      })
        .then(res => res.json())
        .then(data => setUserPrediction(data.prediction))
        .catch(() => setUserPrediction(null));
    }
  }, [userLocation]);
  // ---------------------------------------------------

  const fetchStations = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/`);
      if (response.ok) {
        const data = await response.json();
        setStations(data);
      }
    } catch (error) {
      console.error('Error fetching stations:', error);
    }
    setLoading(false);
  };

  // Function to get reverse geocode information (for StationMap)
  const getLocationDetails = async (lat, lon) => {
    const url = `http://localhost:3000/api/stations/reverse-geocode?lat=${lat}&lon=${lon}`;
    const response = await fetch(url);
    if (response.ok) {
      const data = await response.json();
      return {
        state: data.address?.state || "Unknown",
        district: data.address?.county || data.address?.district || data.address?.state_district || "Unknown",
        block: data.address?.city || data.address?.town || data.address?.village || data.address?.hamlet || data.address?.locality || "Unknown",
        village: data.address?.village || data.address?.town || data.address?.hamlet || data.address?.suburb || data.address?.city || "Unknown"
      };
    } else {
      return {
        state: "Unknown",
        district: "Unknown",
        block: "Unknown",
        village: "Unknown"
      };
    }
  };

  // Used by StationMap "Add station here"
  const createStationAtLocation = async (lat, lng) => {
    const locDetails = await getLocationDetails(lat, lng);
    const payload = {
      name: "MapPoint Station",
      ...locDetails,
      latitude: lat,
      longitude: lng,
      latestLevel: 2 + Math.random(),
      temperature: 28 + Math.random() * 6,
      rainfall: 10 + Math.random() * 30,
      ph: 6.5 + Math.random() * 1,
      dissolved_oxygen: 7 + Math.random() * 2
    };
    try {
      const response = await fetch(`${API_URL}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (response.ok) {
        await refreshData();
        alert(`Station created:\nState: ${locDetails.state}\nBlock: ${locDetails.block}\nVillage: ${locDetails.village}`);
      } else {
        alert("Failed to create station: " + (await response.text()));
      }
    } catch (error) {
      alert("Error: " + error.message);
    }
  };

  const fetchPredictions = async () => {
    try {
      const response = await fetch(PREDICTIONS_API_URL);
      if (response.ok) {
        const data = await response.json();
        setPredictions(data.predictions || []);
      }
    } catch (error) {
      console.error('Error fetching predictions:', error);
    }
  };

  const refreshData = () => {
    fetchStations();
    fetchPredictions();
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🌊 AquaIntel Water Monitoring</h1>
        <p>Smart Water Resource Prediction & Management</p>
      </header>

      <nav className="app-nav">
        <button
          className={activeTab === 'dashboard' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setActiveTab('dashboard')}
        >
          📊 Dashboard
        </button>
        <button
          className={activeTab === 'add-station' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setActiveTab('add-station')}
        >
          ➕ Add Station
        </button>
        <button
          className={activeTab === 'stations' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setActiveTab('stations')}
        >
          🏭 Stations
        </button>
        <button
          className={activeTab === 'predictions' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setActiveTab('predictions')}
        >
          ⚠️ Predictions
        </button>
      </nav>

      <main className="app-main">
        {loading && <div className="loading">Loading...</div>}

        {activeTab === 'dashboard' && (
          <div>
            <StationMap onStationCreate={createStationAtLocation} />
            <Dashboard
              stations={stations}
              predictions={predictions}
              onRefresh={refreshData}
            />
          </div>
        )}
        {activeTab === 'add-station' && (
          <StationForm
            apiUrl={API_URL}
            onStationAdded={refreshData}
          />
        )}
        {activeTab === 'stations' && (
          <StationsList
            stations={stations}
            apiUrl={API_URL}
            onStationUpdated={refreshData}
          />
        )}

        {activeTab === 'predictions' && (
          <div className="user-location-card">
            {/* ----------- USER LOCATION PREDICTION CARD ----------- */}
            {userPrediction && userLocation && (
              <div style={{
                background: "linear-gradient(135deg,#667eea,#764ba2)",
                marginBottom: "2rem",
                borderRadius: "15px",
                padding: "1.5rem",
                color: "#fff",
                boxShadow: "0 2px 18px rgba(0,0,0,0.12)",
                border: "2px solid #fff"
              }}>
                <h2>🚩 Prediction at Your Location</h2>
                <p><b>Lat:</b> {userLocation.lat.toFixed(5)} <b>Lon:</b> {userLocation.lng.toFixed(5)}</p>
                <div>
                  <b>Alert:</b> {userPrediction?.alert_level ?? userPrediction?.level ?? '-'}
                </div>
                <div>
                  <b>Message:</b> {userPrediction?.crisis_message ?? '-'}
                </div>
                {/* Add more fields if needed */}
              </div>
            )}
            {/* ----------------------------------------------------- */}
            <PredictionsList
              predictions={predictions}
              onRefresh={refreshData}
            />
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>© 2025 AquaIntel - Smart Water Management System</p>
      </footer>
    </div>
  );
}

export default App;

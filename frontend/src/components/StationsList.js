import React from 'react';
import './StationsList.css';

const StationsList = ({ stations, apiUrl, onStationUpdated }) => {
  const deleteStation = async (stationId) => {
    if (window.confirm('Are you sure you want to delete this station?')) {
      try {
        const response = await fetch(`${apiUrl}/stations/${stationId}`, {
          method: 'DELETE'
        });
        if (response.ok) {
          onStationUpdated();
          alert('Station deleted successfully');
        }
      } catch (error) {
        alert('Error deleting station');
      }
    }
  };

  return (
    <div className="stations-list">
      <h2>🏭 Water Monitoring Stations</h2>
      
      {stations.length === 0 ? (
        <div className="no-data">
          <p>No stations found. Add your first station to get started!</p>
        </div>
      ) : (
        <div className="stations-grid">
          {stations.map(station => (
            <div key={station._id} className="station-card">
              <div className="station-header">
                <h3>{station.name}</h3>
                <button 
                  className="delete-btn"
                  onClick={() => deleteStation(station._id)}
                >
                  🗑️
                </button>
              </div>
              
              <div className="station-details">
                <div className="detail-row">
                  <span className="label">📍 Location:</span>
                  <span>{station.village}, {station.block}</span>
                </div>
                <div className="detail-row">
                  <span className="label">🗺️ District:</span>
                  <span>{station.district}, {station.state}</span>
                </div>
                <div className="detail-row">
                  <span className="label">🌊 Water Level:</span>
                  <span>{station.latestLevel}m</span>
                </div>
                <div className="detail-row">
                  <span className="label">📍 Coordinates:</span>
                  <span>{station.latitude}, {station.longitude}</span>
                </div>
                <div className="detail-row">
                  <span className="label">📅 Last Updated:</span>
                  <span>{new Date(station.lastUpdated).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StationsList;

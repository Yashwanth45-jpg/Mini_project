import React from 'react';
import './PredictionsList.css';

const PredictionsList = ({ predictions, onRefresh }) => {
  const getAlertColor = (level) => {
    switch(level) {
      case 'CRITICAL': return '#ff4444';
      case 'HIGH': return '#ff8800';
      case 'MEDIUM': return '#ffaa00';
      case 'LOW': return '#44aa44';
      default: return '#666';
    }
  };

  const getAlertIcon = (level) => {
    switch(level) {
      case 'CRITICAL': return '🚨';
      case 'HIGH': return '⚠️';
      case 'MEDIUM': return '📈';
      case 'LOW': return '✅';
      default: return '📊';
    }
  };

  return (
    <div className="predictions-list">
      <div className="predictions-header">
        <h2>⚠️ Water Crisis Predictions</h2>
        <button onClick={onRefresh} className="refresh-btn">
          🔄 Refresh
        </button>
      </div>

      {predictions.length === 0 ? (
        <div className="no-data">
          <p>No predictions available. Add stations to generate predictions.</p>
        </div>
      ) : (
        <div className="predictions-container">
          {predictions.map(prediction => (
            <div key={prediction._id} className={`prediction-item ${prediction.alert_level.toLowerCase()}`}>
              <div className="prediction-main">
                <div className="prediction-location">
                  <h3>{getAlertIcon(prediction.alert_level)} {prediction.village_name}</h3>
                  <p className="coordinates">
                    📍 {prediction.latitude}, {prediction.longitude}
                  </p>
                </div>
                
                <div className="prediction-status">
                  <div 
                    className="alert-badge"
                    style={{backgroundColor: getAlertColor(prediction.alert_level)}}
                  >
                    {prediction.alert_level}
                  </div>
                  <div className="crisis-timeline">
                    {prediction.days_until_crisis ? 
                      `${prediction.days_until_crisis} days to crisis` : 
                      'Stable for 45+ days'
                    }
                  </div>
                </div>
              </div>

              <div className="prediction-message">
                <p>{prediction.crisis_message}</p>
              </div>

              <div className="prediction-details">
                <div className="detail-section">
                  <h4>💧 Current Conditions</h4>
                  <div className="conditions-grid">
                    <span>Water Level: {prediction.input_parameters?.current_water_level}m</span>
                    <span>Temperature: {prediction.input_parameters?.temperature}°C</span>
                    <span>Rainfall: {prediction.input_parameters?.rainfall}mm</span>
                    <span>pH: {prediction.input_parameters?.ph}</span>
                    <span>DO: {prediction.input_parameters?.dissolved_oxygen} mg/L</span>
                    <span>Confidence: {(prediction.confidence_score * 100).toFixed(1)}%</span>
                  </div>
                </div>

                <div className="detail-section">
                  <h4>💡 Recommendations</h4>
                  <ul>
                    {prediction.recommendations?.map((rec, index) => (
                      <li key={index}>{rec}</li>
                    ))}
                  </ul>
                </div>

                <div className="prediction-meta">
                  <small>
                    📅 Generated: {new Date(prediction.prediction_date).toLocaleString()} | 
                    🤖 Model: {prediction.model_info?.type} ({prediction.model_info?.accuracy})
                  </small>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PredictionsList;

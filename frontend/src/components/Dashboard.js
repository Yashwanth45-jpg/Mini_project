import React from 'react';
import './Dashboard.css';

const Dashboard = ({ stations, predictions, onRefresh }) => {
  const criticalAlerts = predictions.filter(p => p.alert_level === 'CRITICAL');
  const highAlerts = predictions.filter(p => p.alert_level === 'HIGH');
  const mediumAlerts = predictions.filter(p => p.alert_level === 'MEDIUM');
  
  const getAlertColor = (level) => {
    switch(level) {
      case 'CRITICAL': return '#ff4444';
      case 'HIGH': return '#ff8800';
      case 'MEDIUM': return '#ffaa00';
      case 'LOW': return '#44aa44';
      default: return '#666';
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>📊 Water Monitoring Dashboard</h2>
        <button onClick={onRefresh} className="refresh-btn">
          🔄 Refresh Data
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>🏭 Total Stations</h3>
          <div className="stat-number">{stations.length}</div>
        </div>
        
        <div className="stat-card critical">
          <h3>🚨 Critical Alerts</h3>
          <div className="stat-number">{criticalAlerts.length}</div>
        </div>
        
        <div className="stat-card high">
          <h3>⚠️ High Alerts</h3>
          <div className="stat-number">{highAlerts.length}</div>
        </div>
        
        <div className="stat-card medium">
          <h3>📈 Medium Alerts</h3>
          <div className="stat-number">{mediumAlerts.length}</div>
        </div>
      </div>

      <div className="alerts-section">
        <h3>🚨 Recent Critical Alerts</h3>
        {criticalAlerts.length > 0 ? (
          <div className="alerts-list">
            {criticalAlerts.slice(0, 5).map(prediction => (
              <div key={prediction._id} className="alert-item critical-alert">
                <div className="alert-location">
                  📍 {prediction.village_name}
                </div>
                <div className="alert-message">
                  {prediction.crisis_message}
                </div>
                <div className="alert-level" style={{color: getAlertColor(prediction.alert_level)}}>
                  {prediction.alert_level}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="no-alerts">✅ No critical alerts at this time</p>
        )}
      </div>

      <div className="recent-predictions">
        <h3>📋 Recent Predictions</h3>
        <div className="predictions-grid">
          {predictions.slice(0, 6).map(prediction => (
            <div key={prediction._id} className="prediction-card">
              <div className="prediction-location">
                📍 {prediction.village_name}
              </div>
              <div className="prediction-level">
                Water Level: {prediction.input_parameters?.current_water_level || 'N/A'}m
              </div>
              <div 
                className="prediction-alert"
                style={{color: getAlertColor(prediction.alert_level)}}
              >
                {prediction.alert_level}
              </div>
              <div className="prediction-days">
                {prediction.days_until_crisis ? 
                  `${prediction.days_until_crisis} days to crisis` : 
                  'Stable for 45+ days'
                }
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

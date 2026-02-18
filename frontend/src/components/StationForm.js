import React, { useState } from 'react';
import './StationForm.css';

const StationForm = ({ apiUrl, onStationAdded }) => {
  const [formData, setFormData] = useState({
    name: '',
    state: '',
    district: '',
    block: '',
    village: '',
    latitude: '',
    longitude: '',
    latestLevel: '',
    temperature: '',
    rainfall: '',
    ph: '',
    dissolved_oxygen: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage('');

    try {
      const payload = {
        ...formData,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        latestLevel: parseFloat(formData.latestLevel),
        temperature: formData.temperature ? parseFloat(formData.temperature) : undefined,
        rainfall: formData.rainfall ? parseFloat(formData.rainfall) : undefined,
        ph: formData.ph ? parseFloat(formData.ph) : undefined,
        dissolved_oxygen: formData.dissolved_oxygen ? parseFloat(formData.dissolved_oxygen) : undefined
      };

      const response = await fetch(`${apiUrl}/stations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setMessage('✅ Station created successfully! Prediction generated.');
        setFormData({
          name: '', state: '', district: '', block: '', village: '',
          latitude: '', longitude: '', latestLevel: '',
          temperature: '', rainfall: '', ph: '', dissolved_oxygen: ''
        });
        onStationAdded();
      } else {
        const error = await response.json();
        setMessage(`❌ Error: ${error.message}`);
      }
    } catch (error) {
      setMessage(`❌ Network error: ${error.message}`);
    }
    
    setIsSubmitting(false);
  };

  return (
    <div className="station-form">
      <h2>Add New Water Station</h2>
      
      {message && <div className="message">{message}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-section">
          <h3>📍 Location Details</h3>
          <div className="form-row">
            <input
              type="text"
              name="name"
              placeholder="Station Name *"
              value={formData.name}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="state"
              placeholder="State *"
              value={formData.state}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-row">
            <input
              type="text"
              name="district"
              placeholder="District *"
              value={formData.district}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="block"
              placeholder="Block *"
              value={formData.block}
              onChange={handleChange}
              required
            />
          </div>
          <input
            type="text"
            name="village"
            placeholder="Village *"
            value={formData.village}
            onChange={handleChange}
            required
          />
          <div className="form-row">
            <input
              type="number"
              step="any"
              name="latitude"
              placeholder="Latitude *"
              value={formData.latitude}
              onChange={handleChange}
              required
            />
            <input
              type="number"
              step="any"
              name="longitude"
              placeholder="Longitude *"
              value={formData.longitude}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-section">
          <h3>🌊 Water Level</h3>
          <input
            type="number"
            step="any"
            name="latestLevel"
            placeholder="Current Water Level (m) *"
            value={formData.latestLevel}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-section">
          <h3>🌡️ Environmental Data (Optional)</h3>
          <div className="form-row">
            <input
              type="number"
              step="any"
              name="temperature"
              placeholder="Temperature (°C)"
              value={formData.temperature}
              onChange={handleChange}
            />
            <input
              type="number"
              step="any"
              name="rainfall"
              placeholder="Rainfall (mm)"
              value={formData.rainfall}
              onChange={handleChange}
            />
          </div>
          <div className="form-row">
            <input
              type="number"
              step="any"
              name="ph"
              placeholder="pH Level"
              value={formData.ph}
              onChange={handleChange}
            />
            <input
              type="number"
              step="any"
              name="dissolved_oxygen"
              placeholder="Dissolved Oxygen (mg/L)"
              value={formData.dissolved_oxygen}
              onChange={handleChange}
            />
          </div>
        </div>

        <button 
          type="submit" 
          className="submit-btn"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Creating Station...' : '➕ Create Station & Generate Prediction'}
        </button>
      </form>
    </div>
  );
};

export default StationForm;

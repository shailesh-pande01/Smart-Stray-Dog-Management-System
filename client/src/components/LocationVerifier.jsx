// LocationVerifier — compares current GPS to stored capture location
// Used when releasing a dog after sterilization
import React, { useState } from 'react';

// Calculate distance between two GPS coords in meters (Haversine formula)
function getDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000; // Earth radius in meters
  const toRad = x => x * Math.PI / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function LocationVerifier({ captureLocation }) {
  const [status, setStatus]   = useState('idle'); // idle | checking | safe | danger | error
  const [distance, setDistance] = useState(null);

  const checkLocation = () => {
    if (!navigator.geolocation) {
      setStatus('error');
      return;
    }
    setStatus('checking');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const dist = getDistanceMeters(
          captureLocation.latitude,
          captureLocation.longitude,
          pos.coords.latitude,
          pos.coords.longitude
        );
        setDistance(Math.round(dist));
        setStatus(dist < 500 ? 'safe' : 'danger');
      },
      () => setStatus('error'),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div>
      {status === 'idle' && (
        <button className="btn btn-warning" onClick={checkLocation}>
          📍 Verify Release Location
        </button>
      )}

      {status === 'checking' && (
        <div className="location-signal signal-check">
          <div className="signal-icon">🔍</div>
          <div className="signal-title">Getting GPS...</div>
          <div className="signal-dist">Please wait</div>
        </div>
      )}

      {status === 'safe' && (
        <div className="location-signal signal-safe">
          <div className="signal-icon">✅</div>
          <div className="signal-title">Safe to Release Dog</div>
          <div className="signal-dist">You are {distance}m from capture location</div>
        </div>
      )}

      {status === 'danger' && (
        <div className="location-signal signal-danger">
          <div className="signal-icon">⛔</div>
          <div className="signal-title">Wrong Location!</div>
          <div className="signal-dist">
            You are {distance}m away — must be within 500m of capture point
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="location-signal signal-danger">
          <div className="signal-icon">❌</div>
          <div className="signal-title">GPS Unavailable</div>
          <div className="signal-dist">Allow location access and try again</div>
        </div>
      )}

      {(status === 'safe' || status === 'danger' || status === 'error') && (
        <button
          className="btn btn-outline"
          style={{ marginTop: 10 }}
          onClick={() => { setStatus('idle'); setDistance(null); }}
        >
          Check Again
        </button>
      )}
    </div>
  );
}

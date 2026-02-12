import React, { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';

const DigitScanner = () => {
  const webcamRef = useRef(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  // Function to capture and send image to Flask
  const capture = useCallback(async () => {
    setLoading(true);
    setPrediction(null); // Clear old result

    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();

      try {
        const response = await fetch('http://localhost:5001/predict', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: imageSrc }),
        });

        if (!response.ok) throw new Error("Backend not responding");

        const data = await response.json();
        setPrediction(data.digit);
      } catch (error) {
        console.error("Scan Error:", error);
        alert("Make sure your Flask server (app.py) is running!");
      } finally {
        setLoading(false);
      }
    }
  }, [webcamRef]);

  return (
    <div style={styles.container}>
      <div style={styles.cameraWrapper}>
        <Webcam
          audio={false}
          ref={webcamRef}
          screenshotFormat="image/jpeg"
          videoConstraints={{ facingMode: "user" }} // Changed to 'user' for laptop testing
          style={styles.webcam}
        />
        {/* The Scanning Box Overlay */}
        <div style={styles.scanOverlay}></div>
      </div>

      <button onClick={capture} style={styles.scanBtn} disabled={loading}>
        {loading ? 'ANALYZING...' : 'SCAN NUMBER'}
      </button>

      {prediction !== null && (
        <div style={styles.resultCard}>
          <p style={styles.resultLabel}>Detected Digit:</p>
          <h1 style={styles.digit}>{prediction}</h1>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: { display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' },
  cameraWrapper: { 
    position: 'relative', 
    width: '320px', 
    height: '320px', 
    borderRadius: '15px', 
    overflow: 'hidden', 
    border: '3px solid #007bff',
    backgroundColor: '#000' 
  },
  webcam: { width: '100%', height: '100%', objectFit: 'cover' },
  scanOverlay: { 
    position: 'absolute', 
    top: '25%', 
    left: '25%', 
    width: '50%', 
    height: '50%', 
    border: '2px dashed #00ff00', 
    boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.5)',
    pointerEvents: 'none'
  },
  scanBtn: { 
    marginTop: '25px', 
    padding: '12px 35px', 
    fontSize: '16px', 
    borderRadius: '8px', 
    border: 'none', 
    backgroundColor: '#007bff', 
    color: '#fff', 
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  resultCard: { 
    marginTop: '20px', 
    padding: '15px', 
    backgroundColor: '#2a2a2a', 
    borderRadius: '12px', 
    textAlign: 'center', 
    width: '100%',
    border: '1px solid #444'
  },
  resultLabel: { color: '#aaa', margin: '0 0 5px 0', fontSize: '0.9rem' },
  digit: { fontSize: '3.5rem', margin: '0', color: '#00ff00' }
};

// CRITICAL: This line prevents the SyntaxError
export default DigitScanner;
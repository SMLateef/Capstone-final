import React, { useState, useEffect } from "react";
import DigitScanner from "./components/DigitScanner";
import "./App.css"; // Ensure this file is empty or reset

function App() {
  const [serverStatus, setServerStatus] = useState("checking");

  // Check if Flask is running on start
  useEffect(() => {
    // Change 5000 to 5001
fetch("http://localhost:5001/predict", { method: "OPTIONS" })
      .then(() => setServerStatus("online"))
      .catch(() => setServerStatus("offline"));
  }, []);

  return (
    <div style={styles.appWrapper}>
      {/* 1. Header with Status Indicator */}
      <header style={styles.header}>
        <h1 style={styles.title}>AI DIGIT SCANNER</h1>
        <div style={{
          ...styles.statusBadge,
          backgroundColor: serverStatus === "online" ? "#28a745" : "#dc3545"
        }}>
          Backend: {serverStatus.toUpperCase()}
        </div>
      </header>

      {/* 2. Main Scanning Area */}
      <main style={styles.mainContainer}>
        <div style={styles.scannerCard}>
          <DigitScanner />
        </div>
      </main>

      {/* 3. Footer / Instructions */}
      <footer style={styles.footer}>
        <p>Place number in center of the dashed box</p>
        <small>Project: Handwritten Digit Recognition</small>
      </footer>
    </div>
  );
}

const styles = {
  appWrapper: {
    width: '100vw',
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#121212', // Darker theme for better camera contrast
    color: '#ffffff',
    margin: 0,
    fontFamily: 'sans-serif'
  },
  header: {
    padding: '20px',
    backgroundColor: '#1f1f1f',
    textAlign: 'center',
    borderBottom: '1px solid #333'
  },
  title: { margin: 0, fontSize: '1.5rem', letterSpacing: '2px' },
  statusBadge: {
    display: 'inline-block',
    marginTop: '10px',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '0.7rem',
    fontWeight: 'bold'
  },
  mainContainer: {
    flex: 1,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '10px'
  },
  scannerCard: {
    width: '100%',
    maxWidth: '400px',
    backgroundColor: '#1f1f1f',
    borderRadius: '20px',
    padding: '15px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
  },
  footer: {
    padding: '20px',
    textAlign: 'center',
    backgroundColor: '#1f1f1f',
    color: '#888',
    fontSize: '0.8rem'
  }
};

export default App;
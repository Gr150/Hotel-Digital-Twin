import React from 'react';

/**
 * App header — BuildSense branding (used by App layout).
 */
export function Header({ isConnected, simulationTime }) {
  return (
    <header className="header">
      <div className="header-brand">
        <h1>BuildSense</h1>
        <p className="header-subtitle">Smart Building Intelligence</p>
      </div>
      <div className="header-info">
        <span className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
          {isConnected ? '● Connected' : '○ Disconnected'}
        </span>
        <span className="sim-time">
          Simulation: {simulationTime}
        </span>
      </div>
    </header>
  );
}

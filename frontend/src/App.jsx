import React, { useEffect, useState, useRef } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { useTwinStore } from './hooks/useTwinStore';
import BuildingScene from './components/BuildingScene';
import AssetTree from './components/AssetTree';
import ControlPanel from './components/ControlPanel';
import KPIPanel from './components/KPIPanel';
import AlertPanel from './components/AlertPanel';
import CopilotChat from './components/CopilotChat';
import ModelStatusBanner from './components/ModelStatusBanner';
import { Header } from './components/Header';
import { RightRailBrand } from './components/Dashboard';
import './App.css';

function AdaptiveAmbient({ zones }) {
  const ref = useRef();
  useEffect(() => {
    if (!ref.current) return;
    const z = zones || [];
    const allOff = z.length > 0 && z.every((x) => x.lightsOn === false);
    ref.current.intensity = allOff ? 0.05 : 0.4;
  }, [zones]);
  return <ambientLight ref={ref} intensity={0.4} />;
}

function App() {
  const { twinState, selectedAsset, loadTwinState, selectAsset, isConnected } = useTwinStore();
  const [activePanel, setActivePanel] = useState('controls');

  useEffect(() => {
    loadTwinState();
  }, [loadTwinState]);

  if (!twinState) {
    return (
      <div className="loading">
        <h2>Loading BuildSense…</h2>
        <p>Connecting to backend server…</p>
      </div>
    );
  }

  return (
    <div className="app">
      <Header
        isConnected={isConnected}
        simulationTime={new Date(twinState.metadata.simulationTime).toLocaleTimeString()}
      />

      {/* Model download / loading status banner */}
      <ModelStatusBanner />

      <div className="main-content">
        {/* Left Panel - Asset Tree */}
        <aside className="left-panel">
          <h3>Building Assets</h3>
          <AssetTree
            assets={twinState.assets}
            relationships={twinState.relationships}
            selectedAsset={selectedAsset}
            onSelectAsset={selectAsset}
            telemetry={twinState.telemetry}
            alerts={twinState.alerts}
          />
        </aside>

        {/* Center - 3D Viewer */}
        <main className="viewer">
          <Canvas
            shadows
            gl={{ antialias: true }}
            onCreated={({ gl, scene }) => {
              gl.setClearColor(0x0a1410);
              scene.background = new THREE.Color(0x0f1a14);
            }}
          >
            <PerspectiveCamera makeDefault position={[80, 60, 80]} fov={55} />
            <OrbitControls
              enablePan={true}
              enableZoom={true}
              enableRotate={true}
              minDistance={30}
              maxDistance={300}
              target={[0, 10, 0]}
              maxPolarAngle={Math.PI / 2.2}
            />
            <ambientLight intensity={1.5} />
            <directionalLight position={[100, 100, 50]} intensity={2} castShadow />
            <directionalLight position={[-100, 50, -50]} intensity={1} />
            <BuildingScene
              assets={twinState.assets}
              telemetry={twinState.telemetry}
              alerts={twinState.alerts}
              selectedAsset={selectedAsset}
              onSelectAsset={selectAsset}
              twinZones={twinState.zones || []}
            />
          </Canvas>
        </main>

        {/* Right Panel - Controls, KPIs, Alerts, Copilot */}
        <aside className="right-panel">
          <RightRailBrand />
          <div className="panel-tabs">
            <button
              className={activePanel === 'controls' ? 'active' : ''}
              onClick={() => setActivePanel('controls')}
            >
              Controls
            </button>
            <button
              className={activePanel === 'kpis' ? 'active' : ''}
              onClick={() => setActivePanel('kpis')}
            >
              KPIs
            </button>
            <button
              className={activePanel === 'alerts' ? 'active' : ''}
              onClick={() => setActivePanel('alerts')}
            >
              Alerts ({twinState.alerts.filter(a => !a.resolved).length})
            </button>
            <button
              className={activePanel === 'copilot' ? 'active' : ''}
              onClick={() => setActivePanel('copilot')}
            >
              🤖 Copilot
            </button>
          </div>

          <div className="panel-content">
            {activePanel === 'controls' && (
              <ControlPanel
                controls={twinState.controls}
                selectedAsset={selectedAsset}
                assets={twinState.assets}
                zones={twinState.zones || []}
                loadTwinState={loadTwinState}
              />
            )}
            {activePanel === 'kpis' && (
              <KPIPanel kpis={twinState.kpis} />
            )}
            {activePanel === 'alerts' && (
              <AlertPanel
                alerts={twinState.alerts}
                assets={twinState.assets}
              />
            )}
            {activePanel === 'copilot' && (
              <CopilotChat />
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default App;

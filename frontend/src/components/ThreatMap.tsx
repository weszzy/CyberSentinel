import { useEffect, useRef, useState, useLayoutEffect } from 'react';
import Globe, { type GlobeMethods } from 'react-globe.gl';

// ---------------------------------------------------------------------
// Type Definitions
// ---------------------------------------------------------------------

/**
 * Represents a single security event to be visualized on the globe.
 */
export interface ThreatData {
    lat: number;
    lng: number;
    size: number;
    color: string;
    label: string;
}

interface ThreatMapProps {
    data: ThreatData[];
}

// ---------------------------------------------------------------------
// Component Implementation
// ---------------------------------------------------------------------

const ThreatMap = ({ data }: ThreatMapProps) => {
    // Refs for direct DOM/WebGL manipulation
    const globeEl = useRef<GlobeMethods | undefined>(undefined);
    const containerRef = useRef<HTMLDivElement>(null);

    // State for responsive canvas sizing
    const [dimensions, setDimensions] = useState({ width: 1, height: 1 });

    // Responsive Layout Engine
    // We use ResizeObserver for robust detection of container size changes.
    useLayoutEffect(() => {
        if (!containerRef.current) return;

        const resizeObserver = new ResizeObserver((entries) => {
            for (const entry of entries) {
                const { width, height } = entry.contentRect;
                setDimensions({ width, height });
            }
        });

        resizeObserver.observe(containerRef.current);

        return () => resizeObserver.disconnect();
    }, []);

    // Globe Auto-Rotation & Configuration
    useEffect(() => {
        if (globeEl.current) {
            // Set a steady rotation for visual engagement
            globeEl.current.controls().autoRotate = true;
            globeEl.current.controls().autoRotateSpeed = 1.0;
            // Disable zoom/pan to keep the dashboard "locked" if desired, 
            // or keep enabled for interactivity.
            globeEl.current.controls().enableZoom = false;
        }
    }, []);

    // Derived State for Visual Indicators
    const isCritical = data.length > 5;
    const statusColor = isCritical ? "text-red-500 border-red-500 bg-red-950/30" : "text-cyber-primary border-cyber-primary bg-black/80";
    const atmosphereColor = isCritical ? "#ff0055" : "#00ff9d";

    return (
        <div
            ref={containerRef}
            className="w-full h-64 border border-cyber-dim rounded overflow-hidden relative bg-black"
        >
            <Globe
                ref={globeEl}
                width={dimensions.width}
                height={dimensions.height}
                backgroundColor="rgba(0,0,0,0)"

                // --- Visual Aesthetic: Holographic Wireframe ---
                globeImageUrl={null} // Disable texture for "Cyber" look
                bumpImageUrl={null}
                showGlobe={true}
                showAtmosphere={true}
                atmosphereColor={atmosphereColor}
                atmosphereAltitude={0.2}

                // --- Data Layer Configuration ---
                pointsData={data}
                pointLat="lat"
                pointLng="lng"
                pointColor="color"
                pointAltitude={0.1}
                pointRadius="size"
                pointLabel="label"

                // Optimization: Ensure unused layers are empty
                hexPolygonsData={[]}
            />

            {/* Visual Overlay: Grid Pattern */}
            <div
                className="absolute inset-0 pointer-events-none opacity-20"
                style={{
                    background: 'radial-gradient(circle, transparent 20%, #000 90%)'
                }}
            />

            {/* Live Status Badge */}
            <div className={`absolute top-2 left-2 text-[10px] p-1 px-2 border rounded z-10 transition-colors duration-300 font-mono ${statusColor} ${isCritical ? "animate-pulse" : ""}`}>
                {isCritical ? "⚠ CRITICAL THREAT LEVEL" : "LIVE THREAT FEED"}
            </div>
        </div>
    );
};

export default ThreatMap;
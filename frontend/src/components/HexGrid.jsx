import { useEffect, useRef, useMemo } from 'react';

/**
 * Animated SVG honeycomb hexagonal grid background.
 * Hexagons pulse softly in gold — pure CSS animation.
 */
export default function HexGrid() {
    const containerRef = useRef(null);

    const hexagons = useMemo(() => {
        const hexSize = 40;
        const cols = 25;
        const rows = 16;
        const hexWidth = hexSize * 2;
        const hexHeight = Math.sqrt(3) * hexSize;
        const items = [];

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const x = col * hexWidth * 0.75;
                const y = row * hexHeight + (col % 2 === 1 ? hexHeight / 2 : 0);
                const isActive = Math.random() < 0.12;
                const delay = Math.random() * 3;
                items.push({ x, y, size: hexSize, isActive, delay, key: `${row}-${col}` });
            }
        }
        return items;
    }, []);

    function hexPoints(cx, cy, size) {
        const points = [];
        for (let i = 0; i < 6; i++) {
            const angle = (Math.PI / 3) * i - Math.PI / 6;
            points.push(`${cx + size * Math.cos(angle)},${cy + size * Math.sin(angle)}`);
        }
        return points.join(' ');
    }

    return (
        <div className="hex-grid-container" ref={containerRef} aria-hidden="true">
            <svg
                viewBox="0 0 1500 1000"
                preserveAspectRatio="xMidYMid slice"
            >
                {hexagons.map((hex) => (
                    <polygon
                        key={hex.key}
                        points={hexPoints(hex.x, hex.y, hex.size)}
                        className={`hex-cell${hex.isActive ? ' active' : ''}`}
                        style={hex.isActive ? { animationDelay: `${hex.delay}s` } : undefined}
                    />
                ))}
            </svg>
        </div>
    );
}

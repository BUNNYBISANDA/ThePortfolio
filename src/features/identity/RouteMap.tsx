'use client';
import { geo } from '@/content/geo';
import { useInView } from '@/lib/hooks';

export function RouteMap() {
  const [ref, inView] = useInView<SVGSVGElement>('0px 0px -20% 0px', true);
  const [fx, fy] = geo.from, [tx, ty] = geo.to;
  return (
    <svg ref={ref} viewBox={`0 0 ${geo.width} ${geo.height}`} className="map" data-in={inView || undefined}
      role="img" aria-label={`Map showing the journey from Sri Lanka to Bangkok, about ${geo.km} kilometres`}>
      <path d={geo.graticule} className="map-grid" />
      <path d={geo.land} className="map-land" />
      <path d={geo.sriLanka} className="map-home" />
      <path d={geo.route} className="map-route" pathLength={1} />
      {([[fx, fy, 'SRI LANKA', -14, 40], [tx, ty, 'BANGKOK', 14, -18]] as const).map(([x, y, l, dx, dy]) => (
        <g key={l}>
          <circle cx={x} cy={y} r="5" className="map-dot" />
          <circle cx={x} cy={y} r="14" className="map-ring" />
          <text x={x + dx} y={y + dy}>{l}</text>
        </g>
      ))}
      <text x={(fx + tx) / 2} y={(fy + ty) / 2 - 16} textAnchor="middle" className="map-km">≈ {geo.km.toLocaleString('en')} km</text>
    </svg>
  );
}

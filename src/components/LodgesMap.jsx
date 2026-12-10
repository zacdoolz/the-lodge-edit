import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { formatRand, useSafariDeals } from '../store/SafariDealsContext.jsx';

// Offline pastel South Africa canvas tile layer (zero external network errors)
function createPastelMapLayer() {
  const PastelGrid = L.GridLayer.extend({
    createTile(coords) {
      const tile = document.createElement('canvas');
      const size = this.getTileSize();
      tile.width = size.x;
      tile.height = size.y;
      const ctx = tile.getContext('2d');

      ctx.fillStyle = '#D9EFFB';
      ctx.fillRect(0, 0, size.x, size.y);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, (coords.x * 43 + 80) % size.y);
      ctx.lineTo(size.x, (coords.y * 59 + 140) % size.y);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(19, 41, 75, 0.03)';
      ctx.lineWidth = 1;
      ctx.strokeRect(0, 0, size.x, size.y);

      return tile;
    }
  });
  return new PastelGrid();
}

// Non-overlapping regional coordinates calibrated for fractional zoom ~5.1 so all 10 price pins stay clear
const DISPLAY_OFFSETS = {
  'marula-ridge': [-22.6, 31.6],
  'timbavati-pans': [-24.2, 32.0],
  'mopane-star': [-25.9, 31.7],
  'kalahari-drift': [-22.9, 25.0],
  'thaba-plains': [-24.6, 24.3],
  'acacia-boulders': [-25.0, 28.0],
  'crater-koppie': [-26.8, 27.6],
  'bantry-ridge': [-31.5, 17.8],
  'fynbos-cove': [-33.4, 18.0],
  'constantia-vines': [-33.1, 22.0]
};

export default function LodgesMap({ lodges }) {
  const mapHostRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);
  const { getRate, createEnquiry, recordRecentlyViewed } = useSafariDeals();
  const [selectedLodge, setSelectedLodge] = useState(lodges[0] || null);

  useEffect(() => {
    if (lodges.length > 0 && (!selectedLodge || !lodges.some((l) => l.id === selectedLodge.id))) {
      setSelectedLodge(lodges[0]);
    } else if (lodges.length === 0) {
      setSelectedLodge(null);
    }
  }, [lodges, selectedLodge]);

  useEffect(() => {
    if (!mapHostRef.current || mapRef.current) return;

    const map = L.map(mapHostRef.current, {
      center: [-29.4, 24.8],
      zoom: 5.0,
      zoomSnap: 0.25,
      zoomDelta: 0.5,
      zoomControl: true,
      attributionControl: false,
      zoomAnimation: false,
      fadeAnimation: false,
      markerZoomAnimation: false
    });

    createPastelMapLayer().addTo(map);

    const saOutline = [
      [-22.15, 29.3], [-22.35, 31.1], [-23.85, 31.85], [-25.4, 32.0],
      [-26.85, 32.88], [-28.4, 32.42], [-29.85, 31.05], [-31.6, 29.55],
      [-33.0, 27.9], [-33.95, 25.65], [-34.2, 22.1], [-34.82, 20.0],
      [-34.35, 18.45], [-33.88, 18.38], [-32.8, 17.95], [-31.5, 18.05],
      [-29.6, 17.0], [-28.65, 16.48], [-28.45, 18.2], [-28.75, 20.0],
      [-26.8, 20.05], [-25.5, 20.7], [-25.8, 22.9], [-24.6, 26.0],
      [-23.7, 27.1], [-22.6, 28.2]
    ];
    L.polygon(saOutline, {
      color: '#9ECAE1',
      weight: 1.8,
      fillColor: '#F3F8F5',
      fillOpacity: 0.94
    }).addTo(map);

    const reserves = [
      [[-23.6, 30.8], [-23.6, 31.9], [-25.4, 31.9], [-25.4, 30.8]],
      [[-24.4, 25.9], [-24.4, 26.8], [-25.1, 26.8], [-25.1, 25.9]],
      [[-25.0, 26.9], [-25.0, 27.4], [-25.5, 27.4], [-25.5, 26.9]],
      [[-33.7, 18.1], [-33.7, 18.7], [-34.3, 18.7], [-34.3, 18.1]]
    ];
    reserves.forEach((coords) => {
      L.polygon(coords, {
        stroke: false,
        fillColor: '#C8EDB8',
        fillOpacity: 0.62
      }).addTo(map);
    });

    [
      { pos: [-29.2, 24.4], text: 'South Africa' }
    ].forEach((lbl) => {
      L.marker(lbl.pos, {
        interactive: false,
        icon: L.divIcon({
          className: 'safari-pin-icon',
          html: `<span class="map-region-caption">${lbl.text}</span>`,
          iconSize: [0, 0]
        })
      }).addTo(map);
    });

    const markersLayer = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = markersLayer;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    const coordsList = lodges.map((lodge) => {
      const [displayLat, displayLng] = DISPLAY_OFFSETS[lodge.id] || [lodge.lat, lodge.lng];
      const { price } = getRate(lodge);
      const isSelected = selectedLodge?.id === lodge.id;
      const icon = L.divIcon({
        className: 'safari-pin-icon',
        html: `<span class="safari-price-pin ${isSelected ? 'selected' : ''}">${formatRand(price)}</span>`,
        iconSize: [0, 0]
      });

      const marker = L.marker([displayLat, displayLng], {
        icon,
        zIndexOffset: isSelected ? 500 : 100
      });
      marker.on('click', () => {
        setSelectedLodge(lodge);
        recordRecentlyViewed(lodge.id);
      });
      marker.addTo(layer);
      return [displayLat, displayLng];
    });

    if (coordsList.length > 1) {
      const bounds = L.latLngBounds(coordsList);
      map.fitBounds(bounds, {
        paddingTopLeft: [36, 28],
        paddingBottomRight: [36, 136],
        maxZoom: 5.5,
        animate: false
      });
    } else if (coordsList.length === 1) {
      map.setView([coordsList[0][0] - 0.6, coordsList[0][1]], 6, { animate: false });
    }
  }, [lodges, selectedLodge, getRate, recordRecentlyViewed]);

  const activeRate = selectedLodge ? getRate(selectedLodge) : null;

  return (
    <div className="map-container-wrap" data-testid="deals-leaflet-map">
      <div ref={mapHostRef} className="leaflet-map-host" />

      {selectedLodge && activeRate ? (
        <div className="map-overlay-card" data-testid="map-selected-card">
          <div className="map-overlay-top">
            <div>
              <div style={{ fontSize: '15px', fontWeight: 700, color: '#111111' }}>
                {selectedLodge.name}
              </div>
              <div style={{ fontSize: '12.5px', color: '#6E6E73', marginTop: '2px' }}>
                {selectedLodge.region} · {selectedLodge.stayWindow}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="map-overlay-price">
                {formatRand(activeRate.price)}
              </div>
              <div style={{ fontSize: '11px', color: '#6E6E73' }}>pppn</div>
            </div>
          </div>

          <div className="map-overlay-actions">
            <button
              type="button"
              className="btn-check-avail"
              onClick={() => createEnquiry(selectedLodge)}
            >
              Check availability
            </button>
            <a
              href={`https://wa.me/${selectedLodge.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp"
            >
              WhatsApp
            </a>
          </div>
        </div>
      ) : null}
    </div>
  );
}

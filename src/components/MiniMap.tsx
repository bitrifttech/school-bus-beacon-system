
import React, { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Bus } from '@/types/index';

interface MiniMapProps {
  bus: Bus;
  nextStopLocation?: { lat: number; lng: number; name?: string };
  apiKey?: string;
}

const MiniMap = ({ bus, nextStopLocation, apiKey }: MiniMapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [mapboxKey] = React.useState<string>(apiKey || 'pk.eyJ1IjoiYmx1ZWFudDEwMSIsImEiOiJjbTloczE2YWswNG5nMmpwbXFjMHBqaGV0In0.sndrK_MJSEROHsleWxtN7g');

  useEffect(() => {
    if (!mapContainer.current || !mapboxKey) return;

    // Use default Austin location if nextStopLocation is not provided
    const stopLocation = nextStopLocation || { lat: 30.2672, lng: -97.7431, name: "Default Stop" };

    mapboxgl.accessToken = mapboxKey;
    
    if (!map.current) {
      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/mapbox/streets-v11',
        center: [bus.location.lng, bus.location.lat],
        zoom: 12,
      });

      // Add navigation controls
      map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');
    }

    // Clear existing markers and sources
    const existingBusMarker = document.querySelector('.bus-marker');
    const existingStopMarker = document.querySelector('.stop-marker');
    if (existingBusMarker) existingBusMarker.remove();
    if (existingStopMarker) existingStopMarker.remove();

    if (map.current.getSource('route')) {
      map.current.removeLayer('route');
      map.current.removeSource('route');
    }

    // Add bus marker
    const busEl = document.createElement('div');
    busEl.className = 'bus-marker w-6 h-6 bg-bus text-bus-foreground rounded-full flex items-center justify-center font-bold shadow-md';
    busEl.innerHTML = `<span style="font-size: 16px;">🚌</span>`;
    
    new mapboxgl.Marker(busEl)
      .setLngLat([bus.location.lng, bus.location.lat])
      .addTo(map.current);

    // Add stop marker
    const stopEl = document.createElement('div');
    stopEl.className = 'stop-marker w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md';
    stopEl.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';
    
    new mapboxgl.Marker(stopEl)
      .setLngLat([stopLocation.lng, stopLocation.lat])
      .addTo(map.current);

    // Get directions
    const getDirections = async () => {
      try {
        const response = await fetch(
          `https://api.mapbox.com/directions/v5/mapbox/driving/${bus.location.lng},${bus.location.lat};${stopLocation.lng},${stopLocation.lat}?geometries=geojson&access_token=${mapboxKey}`
        );
        
        const data = await response.json();
        
        if (data.routes && data.routes.length > 0) {
          const route = data.routes[0].geometry;
          
          map.current?.addSource('route', {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: route
            }
          });

          map.current?.addLayer({
            id: 'route',
            type: 'line',
            source: 'route',
            layout: {
              'line-join': 'round',
              'line-cap': 'round'
            },
            paint: {
              'line-color': '#3b82f6',
              'line-width': 4,
              'line-opacity': 0.75
            }
          });

          // Fit bounds to show both points
          const bounds = new mapboxgl.LngLatBounds()
            .extend([bus.location.lng, bus.location.lat])
            .extend([stopLocation.lng, stopLocation.lat]);

          map.current?.fitBounds(bounds, {
            padding: 50
          });
        }
      } catch (error) {
        console.error("Error fetching directions:", error);
        // Fallback: just fit bounds to show both points without route
        const bounds = new mapboxgl.LngLatBounds()
          .extend([bus.location.lng, bus.location.lat])
          .extend([stopLocation.lng, stopLocation.lat]);

        map.current?.fitBounds(bounds, {
          padding: 50
        });
      }
    };

    getDirections();

    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, [bus, nextStopLocation, mapboxKey]);

  return (
    <div className="relative w-full h-full min-h-[300px]">
      <div ref={mapContainer} className="absolute inset-0 rounded-lg" />
    </div>
  );
};

export default MiniMap;

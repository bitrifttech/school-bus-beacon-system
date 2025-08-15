import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Bus } from '@/utils/mockData';
import { Navigation } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface MapProps {
  bus: Bus | undefined;
  apiKey?: string;
  stopLocation?: { lat: number; lng: number };
  onEtaUpdate?: (eta: number | null) => void;
  hideUserLocation?: boolean;
}

const Map = ({ bus, apiKey, stopLocation, onEtaUpdate, hideUserLocation }: MapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [mapboxKey, setMapboxKey] = useState<string>(apiKey || 'pk.eyJ1IjoiYmx1ZWFudDEwMSIsImEiOiJjbTloczE2YWswNG5nMmpwbXFjMHBqaGV0In0.sndrK_MJSEROHsleWxtN7g');
  const [isMapReady, setIsMapReady] = useState(false);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [busDriverLocation, setBusDriverLocation] = useState<[number, number] | null>(null);
  const [busStopLocation, setBusStopLocation] = useState<{ lat: number; lng: number; name?: string } | null>(null);
  const userMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const busMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const stopMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const busStopMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const popupRefs = useRef<{
    user?: mapboxgl.Popup;
    bus?: mapboxgl.Popup;
    stop?: mapboxgl.Popup;
    busStop?: mapboxgl.Popup;
  }>({});

  // Get user's current location
  useEffect(() => {
    if (hideUserLocation) return;
    
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation([position.coords.longitude, position.coords.latitude]);
        },
        (error) => {
          console.error("Error getting location:", error);
        }
      );
    }
  }, [hideUserLocation]);

  // Get bus driver's real-time location (simulated with GPS updates)
  useEffect(() => {
    if (!bus) return;

    // For now, we'll use the bus location from the database as a fallback
    // In a real implementation, this would come from the driver's mobile GPS
    setBusDriverLocation([bus.location.lng, bus.location.lat]);

    // Simulate periodic location updates from the driver's device
    const locationUpdateInterval = setInterval(() => {
      // In a real app, this would be a real-time update from the driver's GPS
      // For demo purposes, we'll add small random variations to simulate movement
      setBusDriverLocation(prev => {
        if (!prev) return [bus.location.lng, bus.location.lat];
        const variance = 0.0005; // Small movement simulation
        return [
          prev[0] + (Math.random() - 0.5) * variance,
          prev[1] + (Math.random() - 0.5) * variance
        ];
      });
    }, 10000); // Update every 10 seconds

    return () => clearInterval(locationUpdateInterval);
  }, [bus?.id]);

  // Get bus stop location and name from database
  useEffect(() => {
    if (!bus) return;

    const fetchBusStopLocation = async () => {
      try {
        const { data, error } = await supabase
          .from('buses')
          .select('stop_location, stop_name')
          .eq('id', bus.id)
          .maybeSingle();

        if (!error && data?.stop_location) {
          const stopLocationData = data.stop_location;
          if (stopLocationData && 
              typeof stopLocationData === 'object' &&
              'lat' in stopLocationData && 
              'lng' in stopLocationData &&
              typeof stopLocationData.lat === 'number' && 
              typeof stopLocationData.lng === 'number') {
            setBusStopLocation({
              lat: stopLocationData.lat,
              lng: stopLocationData.lng,
              name: data.stop_name || 'Bus Stop'
            });
            console.log("Bus stop location from database:", stopLocationData, "Name:", data.stop_name);
          }
        }
      } catch (error) {
        console.error("Error fetching bus stop location:", error);
      }
    };

    fetchBusStopLocation();
  }, [bus?.id]);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || !mapboxKey || !bus) return;

    mapboxgl.accessToken = mapboxKey;
    
    if (!map.current) {
      // Center map on bus driver's location or fallback to bus location
      const centerLocation = busDriverLocation || [bus.location.lng, bus.location.lat];
      
      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/mapbox/streets-v11',
        center: centerLocation,
        zoom: 14,
      });

      map.current.addControl(
        new mapboxgl.NavigationControl(),
        'top-right'
      );

      map.current.on('load', () => {
        setIsMapReady(true);
      });
    }

    return () => {
      if (map.current) {
        if (userMarkerRef.current) userMarkerRef.current.remove();
        if (busMarkerRef.current) busMarkerRef.current.remove();
        if (stopMarkerRef.current) stopMarkerRef.current.remove();
        if (busStopMarkerRef.current) busStopMarkerRef.current.remove();
        map.current.remove();
        map.current = null;
      }
    };
  }, [mapboxKey]);

  // Update map center when bus driver location changes
  useEffect(() => {
    if (map.current && busDriverLocation) {
      map.current.setCenter(busDriverLocation);
    }
  }, [busDriverLocation]);

  // Handle controls
  useEffect(() => {
    if (!isMapReady || !map.current) return;

    const locationControls = document.createElement('div');
    locationControls.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';

    if (!hideUserLocation) {
      const goToUserLocationButton = document.createElement('button');
      goToUserLocationButton.className = 'mapboxgl-ctrl-icon mapboxgl-ctrl-user-location';
      goToUserLocationButton.innerHTML = `
        <div class="flex items-center justify-center w-full h-full">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-700">
            <circle cx="12" cy="12" r="10"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
        </div>
      `;
      goToUserLocationButton.addEventListener('click', () => {
        if (userLocation && map.current) {
          map.current.flyTo({
            center: userLocation,
            zoom: 15,
            essential: true
          });
        }
      });
      locationControls.appendChild(goToUserLocationButton);
    }

    const goToBusButton = document.createElement('button');
    goToBusButton.className = 'mapboxgl-ctrl-icon mapboxgl-ctrl-bus-location';
    goToBusButton.innerHTML = `
      <div class="flex items-center justify-center w-full h-full">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-700">
          <path d="M3 6h18v12H3z"/>
          <path d="M5 6V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2"/>
          <circle cx="7" cy="17" r="1"/>
          <circle cx="17" cy="17" r="1"/>
          <path d="M5 12h4"/>
          <path d="M15 12h4"/>
        </svg>
      </div>
    `;
    goToBusButton.addEventListener('click', () => {
      if (busDriverLocation && map.current) {
        map.current.flyTo({
          center: busDriverLocation,
          zoom: 15,
          essential: true
        });
      }
    });

    locationControls.appendChild(goToBusButton);

    map.current.addControl({
      onAdd: function() {
        return locationControls;
      },
      onRemove: function() {
        locationControls.parentNode?.removeChild(locationControls);
      }
    }, 'top-right');

  }, [isMapReady, userLocation, hideUserLocation, busDriverLocation]);

  // Add user location marker to map
  useEffect(() => {
    if (!isMapReady || !map.current || !userLocation || hideUserLocation) return;
    
    if (!popupRefs.current.user) {
      popupRefs.current.user = new mapboxgl.Popup({
        closeButton: true,
        closeOnClick: true
      }).setHTML(`
        <div class="p-2">
          <h3 class="font-bold">Your Location</h3>
          <p class="text-sm">Coordinates: ${userLocation[1].toFixed(4)}, ${userLocation[0].toFixed(4)}</p>
        </div>
      `);
    }
    
    if (!userMarkerRef.current) {
      const userMarkerEl = document.createElement('div');
      userMarkerEl.className = 'user-location-marker';
      userMarkerEl.innerHTML = `
        <div class="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center shadow-md animate-pulse">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
        </div>
      `;
      
      userMarkerRef.current = new mapboxgl.Marker(userMarkerEl)
        .setLngLat(userLocation)
        .setPopup(popupRefs.current.user)
        .addTo(map.current);
    } else {
      userMarkerRef.current.setLngLat(userLocation);
    }
  }, [userLocation, isMapReady, hideUserLocation]);

  // Handle bus driver location marker updates with popup
  useEffect(() => {
    if (!isMapReady || !map.current || !busDriverLocation || !bus) return;

    console.log("Adding/updating bus driver marker at:", busDriverLocation);

    if (!popupRefs.current.bus) {
      popupRefs.current.bus = new mapboxgl.Popup({
        closeButton: true,
        closeOnClick: true
      });
    }
    
    popupRefs.current.bus.setHTML(`
      <div class="p-2">
        <h3 class="font-bold">🚌 Bus #${bus.number}</h3>
        <p class="text-sm">Route: ${bus.route}</p>
        <p class="text-sm">Driver: ${bus.driver}</p>
        <p class="text-sm">Status: ${bus.status}</p>
        <p class="text-xs text-gray-500 mt-1">Current Location</p>
      </div>
    `);

    if (!busMarkerRef.current) {
      const busMarkerEl = document.createElement('div');
      busMarkerEl.className = 'bus-marker';
      busMarkerEl.innerHTML = `
        <div class="w-10 h-10 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold shadow-lg cursor-pointer border-2 border-white">
          🚌
        </div>
      `;
      
      busMarkerRef.current = new mapboxgl.Marker(busMarkerEl)
        .setLngLat(busDriverLocation)
        .setPopup(popupRefs.current.bus)
        .addTo(map.current);
    } else {
      busMarkerRef.current.setLngLat(busDriverLocation);
    }
  }, [isMapReady, busDriverLocation, bus?.number, bus?.route, bus?.driver, bus?.status]);

  // Handle stop location marker updates with popup (user-provided stop)
  useEffect(() => {
    if (!isMapReady || !map.current || !stopLocation) return;
    
    if (!popupRefs.current.stop) {
      popupRefs.current.stop = new mapboxgl.Popup({
        closeButton: true,
        closeOnClick: true
      }).setHTML(`
        <div class="p-3">
          <h3 class="font-bold">🚏 Bus Stop</h3>
          <p class="text-sm">Your pickup/drop-off location</p>
          <p class="text-xs">Coordinates: ${stopLocation.lat.toFixed(4)}, ${stopLocation.lng.toFixed(4)}</p>
        </div>
      `);
    }

    if (!stopMarkerRef.current) {
      const stopMarkerEl = document.createElement('div');
      stopMarkerEl.className = 'stop-location-marker';
      stopMarkerEl.innerHTML = `
        <div class="w-10 h-10 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg cursor-pointer border-2 border-white animate-pulse">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="drop-shadow-sm">
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
        </div>
      `;

      stopMarkerRef.current = new mapboxgl.Marker(stopMarkerEl)
        .setLngLat([stopLocation.lng, stopLocation.lat])
        .setPopup(popupRefs.current.stop)
        .addTo(map.current);
    } else {
      stopMarkerRef.current.setLngLat([stopLocation.lng, stopLocation.lat]);
    }
  }, [stopLocation, isMapReady]);

  // Handle bus stop location marker from database
  useEffect(() => {
    if (!isMapReady || !map.current || !busStopLocation) return;
    
    console.log("Adding bus stop marker from database at:", busStopLocation);
    
    if (!popupRefs.current.busStop) {
      popupRefs.current.busStop = new mapboxgl.Popup({
        closeButton: true,
        closeOnClick: true
      });
    }

    popupRefs.current.busStop.setHTML(`
      <div class="p-3">
        <h3 class="font-bold text-lg">🚏 ${busStopLocation.name || 'Bus Stop'}</h3>
        <p class="text-sm text-gray-600 mt-1">Official bus route stop</p>
        <p class="text-xs text-gray-500 mt-2">Coordinates: ${busStopLocation.lat.toFixed(4)}, ${busStopLocation.lng.toFixed(4)}</p>
      </div>
    `);

    if (!busStopMarkerRef.current) {
      const busStopMarkerEl = document.createElement('div');
      busStopMarkerEl.className = 'bus-stop-location-marker';
      busStopMarkerEl.innerHTML = `
        <div class="w-12 h-12 bg-green-500 text-white rounded-full flex items-center justify-center shadow-lg cursor-pointer border-4 border-white">
          🚏
        </div>
      `;

      busStopMarkerRef.current = new mapboxgl.Marker(busStopMarkerEl)
        .setLngLat([busStopLocation.lng, busStopLocation.lat])
        .setPopup(popupRefs.current.busStop)
        .addTo(map.current);
    } else {
      busStopMarkerRef.current.setLngLat([busStopLocation.lng, busStopLocation.lat]);
    }
  }, [busStopLocation, isMapReady]);

  // Add route drawing between bus and stop
  useEffect(() => {
    if (!isMapReady || !map.current || !busDriverLocation) return;
    
    // Use bus stop from database first, then user-provided stop location
    const targetLocation = busStopLocation || stopLocation;
    if (!targetLocation) return;

    const drawRoute = async () => {
      try {
        // Remove existing route if it exists
        if (map.current?.getSource('route')) {
          map.current.removeLayer('route');
          map.current.removeSource('route');
        }

        console.log("Drawing route from bus:", busDriverLocation, "to stop:", targetLocation);
        
        const response = await fetch(
          `https://api.mapbox.com/directions/v5/mapbox/driving/${busDriverLocation[0]},${busDriverLocation[1]};${targetLocation.lng},${targetLocation.lat}?geometries=geojson&access_token=${mapboxKey}`
        );
        
        const data = await response.json();
        console.log("Route data received:", data);
        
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
              'line-opacity': 0.8
            }
          });

          console.log("Route drawn successfully");
        }
      } catch (error) {
        console.error("Error drawing route:", error);
      }
    };

    drawRoute();
  }, [isMapReady, busDriverLocation, busStopLocation, stopLocation, mapboxKey]);

  // Calculate and update ETA - use bus driver's current location for calculation
  useEffect(() => {
    if (!isMapReady || !busDriverLocation || !onEtaUpdate) return;
    
    // Use bus stop from database first, then user-provided stop location
    const targetLocation = busStopLocation || stopLocation;
    if (!targetLocation) {
      console.log("No target location available for ETA calculation");
      return;
    }

    const calculateETA = async () => {
      try {
        console.log("Calculating ETA from bus driver location:", busDriverLocation, "to target:", targetLocation);
        
        const response = await fetch(
          `https://api.mapbox.com/directions/v5/mapbox/driving/${busDriverLocation[0]},${busDriverLocation[1]};${targetLocation.lng},${targetLocation.lat}?access_token=${mapboxKey}`
        );
        
        const data = await response.json();
        console.log("Mapbox API response:", data);
        
        if (data.routes && data.routes.length > 0) {
          const etaMinutes = Math.round(data.routes[0].duration / 60);
          console.log("ETA calculated:", etaMinutes, "minutes");
          onEtaUpdate(etaMinutes);
        } else {
          console.log("No routes returned from Mapbox, using fallback ETA");
          onEtaUpdate(bus?.eta || 5);
        }
      } catch (error) {
        console.error("Error calculating ETA:", error);
        console.log("Error calculating ETA, using fallback", bus?.eta);
        onEtaUpdate(bus?.eta || 5);
      }
    };

    calculateETA();
    
    // Recalculate ETA every minute
    const etaInterval = setInterval(calculateETA, 60000);
    return () => clearInterval(etaInterval);
    
  }, [isMapReady, busDriverLocation, busStopLocation, stopLocation, mapboxKey, onEtaUpdate, bus?.eta]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="absolute inset-0" />
    </div>
  );
};

export default Map;

// components/MapWithPoliceStations.tsx

'use client';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { useEffect, useRef } from 'react';

mapboxgl.accessToken = 'YOUR_MAPBOX_ACCESS_TOKEN';

type PoliceStation = {
  name: string;
  coordinates: [number, number];
  analytics: {
    reportsFiled: number;
    activeCases: number;
    responseTime: string;
  };
};

const policeStations: PoliceStation[] = [
  {
    name: 'Gulberg Police Station',
    coordinates: [74.3494, 31.5196],
    analytics: {
      reportsFiled: 132,
      activeCases: 18,
      responseTime: '6 min',
    },
  },
  {
    name: 'Model Town Police Station',
    coordinates: [74.3311, 31.4890],
    analytics: {
      reportsFiled: 95,
      activeCases: 7,
      responseTime: '8 min',
    },
  },
  {
    name: 'Faisal Town Police Station',
    coordinates: [74.3083, 31.4850],
    analytics: {
      reportsFiled: 78,
      activeCases: 4,
      responseTime: '5 min',
    },
  },
];

const MapWithPoliceStations = () => {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapboxMap = useRef<mapboxgl.Map | null>(null);

  useEffect(() => {
    if (mapRef.current && !mapboxMap.current) {
      mapboxMap.current = new mapboxgl.Map({
        container: mapRef.current,
        style: 'mapbox://styles/mapbox/streets-v11',
        center: [74.3587, 31.5204], // Lahore center
        zoom: 11,
      });

      policeStations.forEach((station) => {
        const marker = new mapboxgl.Marker()
          .setLngLat(station.coordinates)
          .setPopup(new mapboxgl.Popup().setHTML(`<strong>${station.name}</strong>`))
          .addTo(mapboxMap.current!);

        marker.getElement().addEventListener('click', () => {
          console.log(`Analytics for ${station.name}:`, station.analytics);
        });
      });
    }

    return () => {
      mapboxMap.current?.remove();
    };
  }, []);

  return <div ref={mapRef} style={{ width: '100%', height: '600px' }} />;
};

export default MapWithPoliceStations;

"use client";

import React, { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import centroid from "@turf/centroid";
import { useStation } from "@/contexts/StationContext";

mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";

interface MapProps {
  mapRef?: React.RefObject<mapboxgl.Map | null>;
}

const Map: React.FC<MapProps> = ({ mapRef }) => {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const { setSelectedStation } = useStation();

  // Helper function to generate realistic crime analytics
  const generateStationAnalytics = (stationName: string) => {
    // Create a simple hash of the station name for consistent data
    const hash = stationName.split("").reduce((a, b) => a + b.charCodeAt(0), 0);
    const seed = hash % 1000;

    return {
      reportsFiled: Math.floor((seed % 100) + 150), // 150-249
      activeCases: Math.floor((seed % 25) + 10), // 10-34
      responseTime: `${Math.floor((seed % 8) + 4)} min`, // 4-11 min
      underInvestigation: Math.floor((seed % 50) + 20), // 20-69
      absconders: Math.floor((seed % 20) + 5), // 5-24
      complains: Math.floor((seed % 200) + 300), // 300-499
    };
  };

  useEffect(() => {
    if (!mapboxgl.accessToken || map.current || !mapContainer.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/dark-v10",
      center: [74.3587, 31.5204],
      zoom: 8,
    });

    // Set the external mapRef if provided
    if (mapRef) {
      mapRef.current = map.current;
    }

    map.current.addControl(new mapboxgl.NavigationControl());

    map.current.on("load", async () => {
      const response = await fetch("/police-stations.json");
      const geojson = await response.json();
      console.log(geojson)

      // Generate point features with analytics data
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const pointFeatures = geojson.features.map((feature: any) => {
        const center = centroid(feature);
        const stationName = feature.properties.name_ps;
        const analytics = generateStationAnalytics(stationName);

        center.properties = {
          ...feature.properties,
          originalType: feature.geometry.type,
          analytics: JSON.stringify(analytics),
        };
        return center;
      });

      const pointData = {
        type: "FeatureCollection" as const,
        features: pointFeatures,
      };

      map.current?.addSource("stations", {
        type: "geojson",
        data: pointData,
      });

      map.current?.addLayer({
        id: "station-points",
        type: "circle",
        source: "stations",
        paint: {
          "circle-radius": 8,
          "circle-color": "#1976d2",
          "circle-stroke-width": 2,
          "circle-stroke-color": "#ffffff",
        },
      });

      map.current?.on("click", "station-points", (e) => {
        const feature = e.features?.[0];
        const props = feature?.properties;

        if (!feature || !props) return;

        const analytics = JSON.parse(props.analytics);
        const stationData = {
          name: props.name_ps,
          id: props.id_ps,
          analytics: analytics,
        };

        // Update the selected station in context
        setSelectedStation(stationData);

        console.log(`📍 Station: ${props.name_ps}`);
        console.log("📊 Analytics:", analytics);
      });

      map.current?.on("mouseenter", "station-points", () => {
        map.current!.getCanvas().style.cursor = "pointer";
      });

      map.current?.on("mouseleave", "station-points", () => {
        map.current!.getCanvas().style.cursor = "";
      });
    });
  }, [setSelectedStation]);

  return (
    <div
      ref={mapContainer}
      style={{ width: "100%", height: "100vh", borderRadius: "8px" }}
    />
  );
};

export default Map;

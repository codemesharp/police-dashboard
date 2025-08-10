"use client";

import dynamic from "next/dynamic";
import { Box, Container, ThemeProvider } from "@mui/material";
import CrimeDashboard from "@/components/CrimeDashboard";
import { StationProvider } from "@/contexts/StationContext";
import { NotificationSidebar } from "@/components/NotificationSidebar";
import { theme } from "@/lib/theme";
import { useRef } from "react";
import mapboxgl from "mapbox-gl";

const Map = dynamic(() => import("@/components/Map"), { ssr: false });

export default function Home() {
  const mapRef = useRef<mapboxgl.Map | null>(null);

  return (
    <ThemeProvider theme={theme}>
      <StationProvider>
        <Container maxWidth={false} disableGutters>
          {/* Horizontal layout: Map + CrimeDashboard */}
          <Box sx={{ display: "flex", height: "100vh", width: "100vw" }}>
            {/* Left Side: Map + Overlay */}
            <Box sx={{ position: "relative", flex: 1, overflow: "hidden" }}>
              {/* Map */}
              <Box
                sx={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  zIndex: 1,
                }}
              >
                <Map mapRef={mapRef} />
              </Box>

              {/* Image Overlay */}
              <Box
                component="img"
                src="/Primary2.png"
                alt="Overlay"
                sx={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  zIndex: 2,
                  pointerEvents: "none",
                }}
              />
            </Box>
            <NotificationSidebar mapRef={mapRef} />

            {/* Right Side: CrimeDashboard */}
            <Box
              sx={{
                position: "absolute",
                right: "4%",
                width: 600, // Default width
                height: "100%",
                zIndex: 3,
                overflowY: "auto",
                
                "@media (min-width: 2560px)": {
                  width: 800, // Width for 4K screens
                },
              }}
            >
              <CrimeDashboard />
            </Box>
          </Box>
        </Container>
      </StationProvider>
    </ThemeProvider>
  );
}

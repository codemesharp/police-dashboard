"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  Box,
  Collapse,
  Typography,
  Badge,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Paper,
  Snackbar,
  Alert,
} from "@mui/material";
import {
  Warning,
  DirectionsCar,
  Security,
  Group,
  NotificationsActive,
} from "@mui/icons-material";
import { useStation } from "@/contexts/StationContext";
import mapboxgl from "mapbox-gl";

interface NotificationLocation {
  lat: number;
  lng: number;
  stationName: string;
  address: string;
}

interface Notification {
  id: string;
  type: "alert" | "accident" | "harassment" | "other";
  title: string;
  location: NotificationLocation;
  timestamp: string;
  image?: string;
  priority: "high" | "medium" | "low";
  addedAt: number;
}

const notificationPool: Notification[] = [
  {
    id: "1",
    type: "alert",
    title: "Bomb Blast",
    location: {
      lat: 32.1022, // y_ps from City Narowal
      lng: 74.8712, // x_ps from City Narowal
      stationName: "City Narowal",
      address: "ABC Bazar, Valgi Market, Narowal",
    },
    timestamp: "34m ago",
    priority: "high",
    addedAt: Date.now() - 34 * 60 * 1000,
  },
  {
    id: "2",
    type: "harassment",
    title: "Child Harassment",
    location: {
      lat: 31.4222, // y_ps from Qila Ahmadabad
      lng: 73.078, // x_ps from Qila Ahmadabad
      stationName: "Kotwali",
      address: "Kotwali",
    },
    timestamp: "34m ago",
    image: "child.png",
    priority: "high",
    addedAt: Date.now() - 34 * 60 * 1000,
  },
  {
    id: "3",
    type: "accident",
    title: "Road Accident",
    location: {
      lat: 32.1022,
      lng: 74.8712,
      stationName: "City Narowal",
      address: "Ring Road, Narowal",
    },
    timestamp: "34m ago",
    priority: "medium",
    addedAt: Date.now() - 34 * 60 * 1000,
  },
  {
    id: "4",
    type: "other",
    title: "Rape",
    location: {
      lat: 32.2347,
      lng: 74.8009,
      stationName: "Qila Ahmadabad",
      address: "Commercial Area, Qila Ahmadabad",
    },
    timestamp: "34m ago",
    priority: "high",
    addedAt: Date.now() - 34 * 60 * 1000,
  },
  {
    id: "5",
    type: "alert",
    title: "Fire Emergency",
    location: {
      lat: 32.1022,
      lng: 74.8712,
      stationName: "City Narowal",
      address: "Industrial Area, Narowal",
    },
    timestamp: "45m ago",
    priority: "high",
    addedAt: Date.now() - 45 * 60 * 1000,
  },
  {
    id: "6",
    type: "accident",
    title: "Traffic Collision",
    location: {
      lat: 32.2347,
      lng: 74.8009,
      stationName: "Qila Ahmadabad",
      address: "Highway Junction, Qila Ahmadabad",
    },
    timestamp: "1h ago",
    priority: "medium",
    addedAt: Date.now() - 60 * 60 * 1000,
  },
];

const getIcon = (type: string) => {
  switch (type) {
    case "alert":
      return <Warning sx={{ color: "white" }} />;
    case "accident":
      return <DirectionsCar sx={{ color: "white" }} />;
    case "harassment":
      return <Security sx={{ color: "white" }} />;
    default:
      return <Group sx={{ color: "white" }} />;
  }
};

export function NotificationSidebar({
  mapRef,
}: {
  mapRef?: React.RefObject<mapboxgl.Map | null>;
}) {
  const [notifications, setNotifications] =
    useState<Notification[]>(notificationPool);
  const [isOpen, setIsOpen] = useState(false);
  const { setSelectedStation } = useStation();

  // Toast notification states
  const [toastOpen, setToastOpen] = useState(false);
  const [currentToastNotification, setCurrentToastNotification] =
    useState<Notification | null>(null);
  const [isGlowing, setIsGlowing] = useState(false);
  const [screenGlow, setScreenGlow] = useState(false); // For edge lighting effect
  const [demoToastShown, setDemoToastShown] = useState(false); // Track if demo toast has been shown
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const mapZoomTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Default map center (you can adjust this to your preferred default location)
  const defaultMapCenter = useMemo<[number, number]>(
    () => [74.3587, 31.5204],
    []
  ); // Center of your region
  const defaultMapZoom = 8;

  // Helper function to generate realistic crime analytics (same as Map component)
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

  const handleNotificationClick = (notification: Notification) => {
    if (mapRef?.current) {
      const map = mapRef.current;

      // Zoom to the notification location
      map.flyTo({
        center: [notification.location.lng, notification.location.lat],
        zoom: 15,
        duration: 2000,
        essential: true,
      });

      // Generate analytics and select the station
      const analytics = generateStationAnalytics(
        notification.location.stationName
      );
      setSelectedStation({
        name: notification.location.stationName,
        id: notification.location.stationName
          .toLowerCase()
          .replace(/\s+/g, "-"),
        analytics: analytics,
      });

      // Auto zoom back to default after 10 seconds
      mapZoomTimeoutRef.current = setTimeout(() => {
        if (mapRef?.current) {
          mapRef.current.flyTo({
            center: defaultMapCenter,
            zoom: defaultMapZoom,
            duration: 2000,
            essential: true,
          });
        }
      }, 10000);

      console.log(`🚨 Zooming to: ${notification.location.stationName}`);
      console.log(
        `📍 Coordinates: ${notification.location.lat}, ${notification.location.lng}`
      );
      console.log(`🏛️ Selected station: ${notification.location.stationName}`);
    }
  };

  // Function to show toast notification with map zoom
  const showToastNotification = useCallback(
    (notification: Notification) => {
      if (!mapRef?.current) return;

      setCurrentToastNotification(notification);
      setToastOpen(true);
      setIsGlowing(true);
      setScreenGlow(true); // Start screen edge glow

      // Zoom to notification location
      mapRef.current.flyTo({
        center: [notification.location.lng, notification.location.lat],
        zoom: 15,
        duration: 1500,
        essential: true,
      });

      // Auto-hide toast after 10 seconds and zoom back to default
      toastTimeoutRef.current = setTimeout(() => {
        setToastOpen(false);
        setIsGlowing(false);
        setScreenGlow(false); // Stop screen edge glow

        // Zoom back to default location after toast disappears
        if (mapRef?.current) {
          mapRef.current.flyTo({
            center: defaultMapCenter,
            zoom: defaultMapZoom,
            duration: 2000,
            essential: true,
          });
        }
      }, 10000);
    },
    [mapRef, defaultMapCenter, defaultMapZoom]
  );

  const handleToastClose = () => {
    setToastOpen(false);
    setIsGlowing(false);
    setScreenGlow(false); // Stop screen edge glow

    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    if (mapZoomTimeoutRef.current) {
      clearTimeout(mapZoomTimeoutRef.current);
    }

    // Zoom back to default location
    if (mapRef?.current) {
      mapRef.current.flyTo({
        center: defaultMapCenter,
        zoom: defaultMapZoom,
        duration: 2000,
        essential: true,
      });
    }
  };

  // useEffect to trigger toast notification once for demo
  useEffect(() => {
    // Only show toast if it hasn't been shown yet
    if (demoToastShown) return;

    // Show toast notification after 10 seconds (only once for demo)
    const initialTimeout = setTimeout(() => {
      const firstNotification = notificationPool[0];
      showToastNotification({
        ...firstNotification,
        id: `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        addedAt: Date.now(),
      });

      // Also add to notifications list
      setNotifications((prev) => [
        {
          ...firstNotification,
          id: `notification-${Date.now()}-${Math.random()
            .toString(36)
            .substr(2, 9)}`,
          timestamp: "now",
          addedAt: Date.now(),
        },
        ...prev,
      ]);

      // Mark demo toast as shown
      setDemoToastShown(true);
    }, 10000); // 10 second delay for demo

    // Cleanup
    return () => {
      clearTimeout(initialTimeout);
    };
  }, [demoToastShown, showToastNotification]);

  return (
    <>
      {screenGlow && (
        <Box
          sx={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            pointerEvents: "none",
            zIndex: 9999,
            "&::before": {
              content: '""',
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: `
                linear-gradient(90deg, #ff0000 0px, transparent 18px, transparent calc(100% - 18px), #ff0000 100%),
                linear-gradient(0deg, #ff0000 0px, transparent 18px, transparent calc(100% - 18px), #ff0000 100%)
              `,
              animation: "edgePulse 2s ease-in-out infinite alternate",
              opacity: 0.4,
            },
            "@keyframes edgePulse": {
              "0%": {
                opacity: 0.1,
                filter: "blur(0px)",
              },
              "50%": {
                opacity: 0.4,
                filter: "blur(2px)",
              },
              "100%": {
                opacity: 0.1,
                filter: "blur(1px)",
              },
            },
          }}
        />
      )}

      <Box
        sx={{
          position: "fixed",
          left: 16,
          top: 16,
          width: 320,
          zIndex: 1300,
          backgroundColor: "transparent", // Transparent background
        }}
      >
        {/* Header */}
        <Paper
          elevation={0} // Remove shadow for flat look
          sx={{
            backgroundColor: "transparent", // Transparent background
            borderRadius: "12px", // Rounded corners
            mb: 1,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              p: 2,
              cursor: "pointer",
              // Removed hover effect as per image
            }}
            onClick={() => setIsOpen(!isOpen)}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <NotificationsActive sx={{ color: "#f44336", fontSize: 20 }} />
              <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
                <Typography
                  variant="subtitle2"
                  sx={{ color: "#f40d03", fontWeight: 600 }}
                >
                  Alerts
                </Typography>
                <Badge
                  badgeContent={notifications.length}
                  color="error"
                  sx={{
                    "& .MuiBadge-badge": {
                      fontSize: "0.75rem",
                      minWidth: 20,
                      height: 20,
                      backgroundColor: "#f44336", // Ensure red color
                      border: isGlowing ? "2px solid #ff0000" : "none",
                      animation: isGlowing
                        ? "glow 1s ease-in-out infinite alternate"
                        : "none",
                      boxShadow: isGlowing
                        ? "0 0 10px #ff0000, 0 0 20px #ff0000, 0 0 30px #ff0000"
                        : "none",
                      transition: "all 0.3s ease",
                    },
                    "@keyframes glow": {
                      "0%": {
                        boxShadow:
                          "0 0 5px #ff0000, 0 0 10px #ff0000, 0 0 15px #ff0000",
                        border: "2px solid #ff0000",
                      },
                      "100%": {
                        boxShadow:
                          "0 0 10px #ff0000, 0 0 20px #ff0000, 0 0 30px #ff0000",
                        border: "2px solid #ff4444",
                      },
                    },
                  }}
                >
                  <Box />
                </Badge>
              </Box>
            </Box>
          </Box>
        </Paper>

        {/* Collapsible Content */}
        <Collapse in={isOpen}>
          <Box
            sx={{
              maxHeight: 400,
              overflow: "hidden",
            }}
          >
            <List
              sx={{
                maxHeight: 350,
                overflowY: "auto",
                p: 0,
                "&::-webkit-scrollbar": {
                  display: "none", // Hide scrollbar completely
                },
                scrollbarWidth: "none", // Hide scrollbar for Firefox
                msOverflowStyle: "none", // Hide scrollbar for IE/Edge
              }}
            >
              {notifications.map((notification) => (
                <Paper
                  key={notification.id}
                  elevation={0} // Remove shadow for flat look
                  sx={{
                    backgroundColor: notification.image
                      ? "#1c1c1e" // Dark black if has image
                      : "rgba(138, 137, 137, 0.7)", // Gray if no image
                    borderRadius: "12px", // Rounded corners
                    mb: 1, // Gap between cards
                    "&:last-child": {
                      mb: 0, // No margin-bottom for the last card
                    },
                  }}
                >
                  <ListItem
                    sx={{
                      alignItems: "flex-start",
                      py: 1.5,
                      px: 2,
                      flexDirection: "column", // Stack content vertically
                      cursor: "pointer",
                      "&:hover": {
                        backgroundColor: "rgba(255, 255, 255, 0.1)",
                      },
                    }}
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "flex-start",
                        width: "100%",
                        mb: notification.image ? 1 : 0, // Add margin bottom if there's an image
                      }}
                    >
                      <ListItemAvatar sx={{ minWidth: "auto", mr: 1.5 }}>
                        <Avatar
                          sx={{
                            backgroundColor: "#292929", // Dark grey background for icon
                            width: 36, // Slightly larger avatar
                            height: 36,
                          }}
                        >
                          {getIcon(notification.type)}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "flex-start",
                            }}
                          >
                            <Typography
                              variant="subtitle2"
                              sx={{ color: "white", fontWeight: 600, flex: 1 }}
                            >
                              {notification.title}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{ color: "rgba(255, 255, 255, 0.7)", ml: 1 }}
                            >
                              {notification.timestamp}
                            </Typography>
                          </Box>
                        }
                        secondary={
                          <Typography
                            component="span"
                            variant="body2"
                            sx={{ color: "rgba(255, 255, 255)", mt: 0.5 }}
                          >
                            📍 {notification.location.stationName} -{" "}
                            {notification.location.address}
                          </Typography>
                        }
                      />
                    </Box>
                    {notification.image && (
                      <Box sx={{ width: "100%", mt: 1 }}>
                        <Box
                          component="img"
                          src={
                            notification.image ||
                            "https://www.shutterstock.com/image-photo/sad-lonely-little-boy-sitting-600nw-1818617270.jpg"
                          }
                          alt={notification.title}
                          sx={{
                            width: "100%",
                            height: 120, // Fixed height for consistency
                            borderRadius: 2,
                            objectFit: "cover",
                          }}
                        />
                      </Box>
                    )}
                  </ListItem>
                </Paper>
              ))}
            </List>

            {/* Footer */}
            {/* <Box
            sx={{
              borderTop: "1px solid rgba(255, 255, 255, 0.1)",
              p: 1,
              textAlign: "center",
              backgroundColor: "rgba(0, 0, 0, 0.8)", // Footer background
              backdropFilter: "blur(10px)",
              borderRadius: "0 0 12px 12px", // Rounded bottom corners
            }}
          >
            <Typography variant="caption" sx={{ color: "rgba(255, 255, 255, 0.6)" }}>
              {notifications.length} total alerts
            </Typography>
          </Box> */}
          </Box>
        </Collapse>

        {/* Toast Notification */}
        <Snackbar
          open={toastOpen}
          autoHideDuration={10000}
          onClose={handleToastClose}
          anchorOrigin={{ vertical: "top", horizontal: "center" }}
          sx={{
            position: "fixed",
            top: 80,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 9999,
          }}
        >
          <Alert
            onClose={handleToastClose}
            severity={
              currentToastNotification?.priority === "high"
                ? "error"
                : currentToastNotification?.priority === "medium"
                ? "warning"
                : "info"
            }
            sx={{
              width: "400px",
              backgroundColor: "#333335",
              color: "white",
              fontSize: "1rem",
              fontWeight: 600,
              boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
              border: "2px solid rgba(255,255,255,0.2)",
              borderRadius: "18px",
              animation: "slideInFromTop 0.5s ease-out",
              "@keyframes slideInFromTop": {
                "0%": {
                  transform: "translateY(-100px)",
                  opacity: 0,
                },
                "100%": {
                  transform: "translateY(0)",
                  opacity: 1,
                },
              },
            }}
          >
            <Box>
              <Typography variant="subtitle1" fontWeight="bold">
                🚨 {currentToastNotification?.title}
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5 }}>
                📍 {currentToastNotification?.location.stationName} -{" "}
                {currentToastNotification?.location.address}
              </Typography>
            </Box>
          </Alert>
        </Snackbar>
      </Box>
    </>
  );
}

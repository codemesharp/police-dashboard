import React, { useState } from "react";
import { Box, Typography, Grid } from "@mui/material";
import { useStation } from "@/contexts/StationContext";
import Image from "next/image";

interface StatItemProps {
  icon: string;
  label: string;
  description: string;
  value: string | number;
  iconColor?: string;
  isSelected?: boolean;
  onClick?: () => void;
  onMouseEnter?: () => void;
}

const StatItem: React.FC<StatItemProps> = ({
  icon,
  label,
  description,
  value,
  iconColor,
  isSelected = false,
  onClick,
  onMouseEnter,
}) => {
  return (
    <Grid
      container
      alignItems="center"
      justifyContent="space-between"
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      sx={{
        background: "url(/bg.png)",
        border: isSelected
          ? "1px solid rgba(255, 255, 255, 0.1)"
          : "1px solid transparent",
        borderRadius: 2,
        p: 1,
        cursor: "pointer",
        transition: "all 0.25s cubic-bezier(0.25, 1, 0.5, 1)", // smoother elastic feel
        transformOrigin: "center",
        ...(isSelected && {
          background: "linear-gradient(90deg, #131313 0%, #1c1c21 100%)",
          transform: "scale(1.05)", // subtle pop-up
          boxShadow: "0px 8px 20px rgba(0, 0, 0, 0.4)",
        }),
        "&:hover": {
          background: "linear-gradient(90deg, #131313 0%, #1c1c21 100%)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          transform: "scale(1.05)", // subtle pop-up
          boxShadow: "0px 8px 20px rgba(0, 0, 0, 0.4)",
          "& .stat-value": {
            opacity: 0.9,
          },
        },
      }}
      spacing={2}
    >
      {/* Left side: icon + text */}
      <Grid item xs={12} sm="auto">
        <Grid
          container
          alignItems="center"
          spacing={2}
          wrap="nowrap"
          sx={{
            flexDirection: { xs: "row", sm: "row" },
          }}
        >
          <Grid
            item
            sx={{
              width: 48,
              height: 48,
              borderRadius: 1.5,
              backgroundColor: iconColor,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Image
              src={`/icons/${icon}.png`}
              alt={label}
              width={52}
              height={52}
              style={{ objectFit: "contain" }}
            />
          </Grid>
          <Grid item>
            <Typography
              variant="h6"
              sx={{
                color: "white",
                fontWeight: 600,
                fontSize: {
                  xs: "1rem", // mobile
                  sm: "1.2rem", // tablets/small screens
                  md: "1.4rem", // 1080p default
                  lg: "1.6rem", // large monitors
                  x4k: "2.5rem", // 4K monitors
                },
                mb: 0.5,
              }}
            >
              {label}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: "#9ca3af",
                fontSize: {
                  xs: "0.8rem",
                  sm: "0.85rem",
                  md: "0.95rem",
                  x4k: "1.4rem",
                },
              }}
            >
              {description}
            </Typography>
          </Grid>
        </Grid>
      </Grid>

      {/* Right side: value */}
      <Grid
        xs={12}
        sm="auto"
        sx={{
          textAlign: { xs: "left", sm: "right" },
          mt: { xs: 1, sm: 0 },
        }}
      >
        <Typography
          className="stat-value"
          variant="h5"
          sx={{
            color: "white",
            fontWeight: 700,
            fontSize: {
              xs: "1.4rem",
              sm: "1.6rem",
              md: "1.8rem",
              x4k: "2.3rem",
            },
            transition: "opacity 0.3s ease",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {value}
        </Typography>
      </Grid>
    </Grid>
  );
};

const CrimeDashboard: React.FC = () => {
  const { selectedStation } = useStation();
  const [selectedStatItem, setSelectedStatItem] = useState<string | null>(
    "complains"
  );

  // Default data when no station is selected
  const defaultData = {
    jurisdiction: "LAHORE",
    complains: "23,456",
    firsRegistered: "16,563",
    responseTime: "45%",
    underInvestigation: "2,564",
    absconders: "454",
    analysisText: "Analysis",
  };

  // Use selected station data if available, otherwise use default
  const displayData = selectedStation
    ? {
        jurisdiction: selectedStation.name.toUpperCase(),
        complains: selectedStation.analytics.complains.toLocaleString(),
        firsRegistered: selectedStation.analytics.reportsFiled.toLocaleString(),
        responseTime: selectedStation.analytics.responseTime,
        underInvestigation:
          selectedStation.analytics.underInvestigation.toLocaleString(),
        absconders: selectedStation.analytics.absconders.toString(),
        analysisText: "Updated",
      }
    : defaultData;
  return (
    <Box
      sx={{
        backgroundColor: "#131313",
        minHeight: "100vh",
        p: 3,
        my: { x4k: 24 },
      }}
    >
      <Box sx={{ mx: "auto" }}>
        {/* Header */}
        <Box mb={4}>
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            mb={2}
          >
            <Box>
              <Typography
                variant="body2"
                sx={{
                  color: "#9ca3af",
                  mb: 1,
                  fontSize: {
                    xs: "0.8rem",
                    sm: "0.85rem",
                    md: "0.95rem",
                    x4k: "1.4rem",
                  },
                }}
              >
                Jurisdiction
              </Typography>
              <Typography
                variant="h3"
                sx={{
                  color: "white",
                  fontWeight: 700,
                  fontSize: "2.5rem",
                }}
              >
                {displayData.jurisdiction}
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Stats Grid */}
        <Box display="flex" flexDirection="column" gap={4}>
          <StatItem
            icon="complains"
            label="COMPLAINS"
            value={displayData.complains}
            description="Total number of complaints received"
            isSelected={selectedStatItem === "complains"}
            onClick={() =>
              setSelectedStatItem(
                selectedStatItem === "complains" ? null : "complains"
              )
            }
            onMouseEnter={() => setSelectedStatItem("complains")}
          />
          <StatItem
            icon="fir"
            label="FIRs REGISTERED"
            value={displayData.firsRegistered}
            description="First Information Reports filed"
            isSelected={selectedStatItem === "fir"}
            onClick={() =>
              setSelectedStatItem(selectedStatItem === "fir" ? null : "fir")
            }
            onMouseEnter={() => setSelectedStatItem("fir")}
          />
          <StatItem
            icon="police"
            label="POLICE RESPONSE TIME"
            value={displayData.responseTime}
            description="Average time taken for police to respond to incidents"
            isSelected={selectedStatItem === "police"}
            onClick={() =>
              setSelectedStatItem(
                selectedStatItem === "police" ? null : "police"
              )
            }
            onMouseEnter={() => setSelectedStatItem("police")}
          />
          <StatItem
            icon="investigation"
            label="UNDER-INVESTIGATION"
            value={displayData.underInvestigation}
            description="Ongoing investigations"
            isSelected={selectedStatItem === "investigation"}
            onClick={() =>
              setSelectedStatItem(
                selectedStatItem === "investigation" ? null : "investigation"
              )
            }
            onMouseEnter={() => setSelectedStatItem("investigation")}
          />
          <StatItem
            icon="absconders"
            label="ABSCONDERS / POS / AL"
            value={displayData.absconders}
            description="Absconders, Persons of Interest, and Alleged Criminals"
            isSelected={selectedStatItem === "absconders"}
            onClick={() =>
              setSelectedStatItem(
                selectedStatItem === "absconders" ? null : "absconders"
              )
            }
            onMouseEnter={() => setSelectedStatItem("absconders")}
          />
          <StatItem
            icon="trends"
            label="CRIME TRENDS"
            value={displayData.analysisText}
            description="Trends and patterns in criminal activity"
            isSelected={selectedStatItem === "trends"}
            onClick={() =>
              setSelectedStatItem(
                selectedStatItem === "trends" ? null : "trends"
              )
            }
            onMouseEnter={() => setSelectedStatItem("trends")}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default CrimeDashboard;

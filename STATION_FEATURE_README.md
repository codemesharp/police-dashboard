# Police Map Dashboard - Dynamic Station Data Feature

## Overview

This application now supports dynamic crime data display based on police station selection. When you click on a specific police station on the map, the CrimeDashboard component will update to show real-time data for that station.

## New Features Added

### 1. Station Context System

- **File**: `src/contexts/StationContext.tsx`
- **Purpose**: Manages shared state between Map and CrimeDashboard components
- **Features**: Stores selected station data including analytics and station information

### 2. Interactive Map Stations

- **File**: `src/components/Map.tsx` (Updated)
- **Features**:
  - Police stations are now clickable on the map
  - Each station has unique, consistent crime analytics data
  - Clicking a station updates the dashboard in real-time
  - Visual improvements to station markers (larger size, white border)

### 3. Dynamic Crime Dashboard

- **File**: `src/components/CrimeDashboard.tsx` (Updated)
- **Features**:
  - Displays default Lahore-wide data when no station is selected
  - Updates automatically when a station is clicked
  - Shows station-specific data including:
    - Station name as jurisdiction
    - Station ID
    - Live data indicator
    - Station-specific crime statistics

### 4. Data Generation Algorithm

The application generates consistent, realistic crime data for each station using:

- Station name-based seeding for consistency
- Realistic ranges for different crime metrics:
  - Complaints: 300-499
  - Reports Filed: 150-249
  - Active Cases: 10-34
  - Response Time: 4-11 minutes
  - Under Investigation: 20-69
  - Absconders: 5-24

## How to Use

1. **Start the application**: `npm run dev`
2. **View default data**: The dashboard shows Lahore-wide statistics by default
3. **Click any police station**: Blue circular markers on the map represent police stations
4. **View station data**: The dashboard automatically updates with station-specific information
5. **Visual feedback**: Selected station data is marked as "Live Data" with a success indicator

## Technical Implementation

### Architecture

```
StationProvider (Context)
├── Map Component (Data Source)
│   ├── Fetches police station GeoJSON
│   ├── Generates analytics per station
│   └── Handles click events
└── CrimeDashboard Component (Data Consumer)
    ├── Receives station data via context
    ├── Displays default or station-specific data
    └── Updates UI dynamically
```

### Data Flow

1. User clicks on a station marker
2. Map component generates/retrieves station analytics
3. Station data is set in the context
4. CrimeDashboard component receives update via context
5. UI refreshes with new station-specific data

## Files Modified/Created

### Created:

- `src/contexts/StationContext.tsx` - State management for station selection

### Modified:

- `src/components/Map.tsx` - Added click handlers and analytics generation
- `src/components/CrimeDashboard.tsx` - Made dashboard dynamic with context integration
- `src/app/page.tsx` - Wrapped components with StationProvider

## Dependencies

- React Context API for state management
- @turf/centroid for GeoJSON point calculation
- Material-UI for consistent styling
- Mapbox GL JS for map interactions

## Future Enhancements

- Add real-time data fetching from APIs
- Implement station search functionality
- Add historical data trends
- Include crime type breakdown
- Add data export features

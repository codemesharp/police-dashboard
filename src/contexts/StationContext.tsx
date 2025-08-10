"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

export interface StationAnalytics {
  reportsFiled: number;
  activeCases: number;
  responseTime: string;
  underInvestigation: number;
  absconders: number;
  complains: number;
}

export interface StationData {
  name: string;
  id: string;
  analytics: StationAnalytics;
}

interface StationContextType {
  selectedStation: StationData | null;
  setSelectedStation: (station: StationData | null) => void;
}

const StationContext = createContext<StationContextType | undefined>(undefined);

export const useStation = () => {
  const context = useContext(StationContext);
  if (context === undefined) {
    throw new Error("useStation must be used within a StationProvider");
  }
  return context;
};

interface StationProviderProps {
  children: ReactNode;
}

export const StationProvider: React.FC<StationProviderProps> = ({
  children,
}) => {
  const [selectedStation, setSelectedStation] = useState<StationData | null>(
    null
  );

  return (
    <StationContext.Provider value={{ selectedStation, setSelectedStation }}>
      {children}
    </StationContext.Provider>
  );
};

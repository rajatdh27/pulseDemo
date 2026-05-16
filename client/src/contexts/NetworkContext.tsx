import React, { createContext, useContext, useState, useCallback } from 'react';

export interface LogEntry {
  timestamp: string;
  message: string;
  type: 'sent' | 'received' | 'error' | 'info';
}

interface NetworkStats {
  status: 'connected' | 'disconnected' | 'connecting';
  latency: number;
  bytesSent: number;
  bytesReceived: number;
}

interface NetworkContextType {
  stats: NetworkStats;
  logs: LogEntry[];
  addLog: (message: string, type: LogEntry['type']) => void;
  updateStats: (updates: Partial<NetworkStats>) => void;
  clearLogs: () => void;
}

const NetworkContext = createContext<NetworkContextType | undefined>(undefined);

export const NetworkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [stats, setStats] = useState<NetworkStats>({
    status: 'disconnected',
    latency: 0,
    bytesSent: 0,
    bytesReceived: 0,
  });
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const addLog = useCallback((message: string, type: LogEntry['type']) => {
    const entry: LogEntry = {
      timestamp: new Date().toLocaleTimeString(),
      message,
      type,
    };
    setLogs((prev) => [entry, ...prev].slice(0, 100));
  }, []);

  const updateStats = useCallback((updates: Partial<NetworkStats>) => {
    setStats((prev) => ({ ...prev, ...updates }));
  }, []);

  const clearLogs = useCallback(() => {
    setLogs([]);
  }, []);

  return (
    <NetworkContext.Provider value={{ stats, logs, addLog, updateStats, clearLogs }}>
      {children}
    </NetworkContext.Provider>
  );
};

export const useNetwork = () => {
  const context = useContext(NetworkContext);
  if (!context) {
    throw new Error('useNetwork must be used within a NetworkProvider');
  }
  return context;
};

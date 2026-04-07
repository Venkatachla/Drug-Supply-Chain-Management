import React, { createContext, useState, useCallback } from 'react';
import toast from 'react-hot-toast';

export const AppContext = createContext();

export function AppProvider({ children }) {
  const [drugs, setDrugs] = useState([]);
  const [selectedDrug, setSelectedDrug] = useState(null);
  const [transferHistory, setTransferHistory] = useState([]);
  const [temperatureLogs, setTemperatureLogs] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);

  const showNotification = useCallback((message, type = 'success') => {
    if (type === 'success') toast.success(message);
    else if (type === 'error') toast.error(message);
    else if (type === 'loading') return toast.loading(message);
  }, []);

  const addDrug = useCallback((drug) => {
    setDrugs(prev => [drug, ...prev]);
  }, []);

  const updateDrug = useCallback((drugId, updates) => {
    setDrugs(prev => prev.map(d => d._id === drugId ? { ...d, ...updates } : d));
  }, []);

  const removeDrug = useCallback((drugId) => {
    setDrugs(prev => prev.filter(d => d._id !== drugId));
  }, []);

  const addTransferRecord = useCallback((record) => {
    setTransferHistory(prev => [record, ...prev]);
  }, []);

  const addTemperatureLog = useCallback((log) => {
    setTemperatureLogs(prev => [log, ...prev]);
  }, []);

  const addAlert = useCallback((alert) => {
    setAlerts(prev => [alert, ...prev]);
    showNotification(`Alert: ${alert.message}`, 'error');
  }, [showNotification]);

  const clearAlerts = useCallback(() => {
    setAlerts([]);
  }, []);

  const value = {
    // Drugs
    drugs,
    setDrugs,
    selectedDrug,
    setSelectedDrug,
    addDrug,
    updateDrug,
    removeDrug,
    
    // Transfer History
    transferHistory,
    setTransferHistory,
    addTransferRecord,
    
    // Temperature Logs
    temperatureLogs,
    setTemperatureLogs,
    addTemperatureLog,
    
    // Alerts
    alerts,
    setAlerts,
    addAlert,
    clearAlerts,
    
    // UI
    loading,
    setLoading,
    showNotification,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

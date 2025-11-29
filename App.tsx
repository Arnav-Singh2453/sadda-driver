/**
 * Driver Dashboard React Native App
 * MongoDB integrated location tracking app for drivers
 */

import React, { useState, useEffect } from 'react';
import {
  StatusBar,
  StyleSheet,
  Alert,
} from 'react-native';

import LoginScreen from './src/components/LoginScreen';
import DashboardScreen from './src/components/DashboardScreen';
import StorageService from './src/services/StorageService';

interface DriverData {
  vehicleNumber: string;
  driverName: string;
  routeId: string;
  contactNumber: string;
}

function App(): React.JSX.Element {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [driverData, setDriverData] = useState<DriverData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkLoginStatus();
  }, []);

  const checkLoginStatus = async () => {
    try {
      const loggedIn = await StorageService.isLoggedIn();
      if (loggedIn) {
        const savedDriverData = await StorageService.getDriverData();
        if (savedDriverData) {
          setDriverData(savedDriverData);
          setIsLoggedIn(true);
        }
      }
    } catch (error) {
      console.error('Error checking login status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginSuccess = (loginData: any) => {
    setDriverData({
      vehicleNumber: loginData.vehicleNumber,
      driverName: loginData.driverName,
      routeId: loginData.routeId,
      contactNumber: loginData.contactNumber,
    });
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setDriverData(null);
  };

  if (isLoading) {
    // You can add a loading screen component here if needed
    return <></>;
  }

  return (
    <>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#f5f5f5"
      />
      {isLoggedIn && driverData ? (
        <DashboardScreen 
          driverData={driverData} 
          onLogout={handleLogout}
        />
      ) : (
        <LoginScreen onLoginSuccess={handleLoginSuccess} />
      )}
    </>
  );
}

export default App;

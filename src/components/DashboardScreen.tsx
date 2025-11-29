import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import DatabaseService from '../services/DatabaseService';
import LocationService from '../services/LocationService';
import StorageService from '../services/StorageService';

interface DriverData {
  vehicleNumber: string;
  driverName: string;
  routeId: string;
  contactNumber: string;
}

interface DashboardScreenProps {
  driverData: DriverData;
  onLogout: () => void;
}

const DashboardScreen: React.FC<DashboardScreenProps> = ({ driverData, onLogout }) => {
  const [currentLocation, setCurrentLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [lastUpdateTime, setLastUpdateTime] = useState<Date | null>(null);
  const [locationUpdateCount, setLocationUpdateCount] = useState(0);

  useEffect(() => {
    checkLocationPermissionAndStart();
    return () => {
      LocationService.stopWatchingLocation();
    };
  }, []);

  const checkLocationPermissionAndStart = async () => {
    try {
      const hasPermission = await LocationService.requestLocationPermission();
      if (hasPermission) {
        startLocationTracking();
      } else {
        Alert.alert('Permission Required', 'Location permission is required for tracking.');
      }
    } catch (error) {
      console.error('Permission error:', error);
      Alert.alert('Error', 'Failed to request location permission.');
    }
  };

  const startLocationTracking = async () => {
    try {
      // Get initial location
      const initialLocation = await LocationService.getCurrentLocation();
      if (initialLocation) {
        setCurrentLocation(initialLocation);
        await updateLocationInDatabase(initialLocation);
      }

      // Start watching location changes
      const watchStarted = await LocationService.startWatchingLocation(async (location) => {
        setCurrentLocation(location);
        setLastUpdateTime(new Date());
        setLocationUpdateCount(prev => prev + 1);
        await updateLocationInDatabase(location);
      });

      setIsTracking(watchStarted);

      if (!watchStarted) {
        Alert.alert('Error', 'Failed to start location tracking.');
      }
    } catch (error) {
      console.error('Location tracking error:', error);
      Alert.alert('Error', 'Failed to start location tracking.');
    }
  };

  const updateLocationInDatabase = async (location: { latitude: number; longitude: number }) => {
    try {
      await DatabaseService.updateCurrentLocation({
        longitude: location.longitude,
        latitude: location.latitude,
        vehicleNumber: driverData.vehicleNumber,
        driverName: driverData.driverName,
      });
    } catch (error) {
      console.error('Database update error:', error);
      // Don't show alerts for database errors as they happen frequently
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout? Location tracking will stop.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              LocationService.stopWatchingLocation();
              await StorageService.clearAll();
              await DatabaseService.disconnect();
              onLogout();
            } catch (error) {
              console.error('Logout error:', error);
              onLogout(); // Proceed with logout even if cleanup fails
            }
          },
        },
      ]
    );
  };

  const formatTimestamp = (date: Date | null) => {
    if (!date) return 'Never';
    return date.toLocaleTimeString();
  };

  const formatCoordinate = (value: number) => {
    return value.toFixed(6);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Driver Dashboard</Text>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutButtonText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Driver Info Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Driver Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Name:</Text>
            <Text style={styles.infoValue}>{driverData.driverName}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Vehicle Number:</Text>
            <Text style={styles.infoValue}>{driverData.vehicleNumber}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Route ID:</Text>
            <Text style={styles.infoValue}>{driverData.routeId}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Contact:</Text>
            <Text style={styles.infoValue}>{driverData.contactNumber}</Text>
          </View>
        </View>

        {/* Tracking Status Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Tracking Status</Text>
          <View style={styles.statusContainer}>
            <View style={[styles.statusIndicator, { backgroundColor: isTracking ? '#4CAF50' : '#F44336' }]} />
            <Text style={styles.statusText}>
              {isTracking ? 'Location tracking is active' : 'Location tracking is inactive'}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Updates sent:</Text>
            <Text style={styles.infoValue}>{locationUpdateCount}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Last update:</Text>
            <Text style={styles.infoValue}>{formatTimestamp(lastUpdateTime)}</Text>
          </View>
        </View>

        {/* Current Location Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Current Location</Text>
          {currentLocation ? (
            <>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Latitude:</Text>
                <Text style={styles.infoValue}>{formatCoordinate(currentLocation.latitude)}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Longitude:</Text>
                <Text style={styles.infoValue}>{formatCoordinate(currentLocation.longitude)}</Text>
              </View>
            </>
          ) : (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#007AFF" />
              <Text style={styles.loadingText}>Getting location...</Text>
            </View>
          )}
        </View>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <Text style={styles.infoCardText}>
            📍 Your location is being tracked and updated in the database every 3 seconds while the app is active.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  logoutButton: {
    backgroundColor: '#F44336',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
  },
  logoutButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  statusText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    marginLeft: 10,
    fontSize: 16,
    color: '#666',
  },
  infoCard: {
    backgroundColor: '#E3F2FD',
    borderRadius: 10,
    padding: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  infoCardText: {
    fontSize: 14,
    color: '#1565C0',
    textAlign: 'center',
  },
});

export default DashboardScreen;
import * as Location from 'expo-location';

class LocationService {
  private subscription: Location.LocationSubscription | null = null;
  private latest: { latitude: number; longitude: number } | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;

  // Request location permissions
  async requestLocationPermission(): Promise<boolean> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Foreground permission not granted');
        return false;
      }

      const backgroundStatus = await Location.requestBackgroundPermissionsAsync();
      if (backgroundStatus.status !== 'granted') {
        console.log('Background permission not granted');
        // Still allow foreground tracking
      }

      return true;
    } catch (error) {
      console.error('Permission request error:', error);
      return false;
    }
  }

  // Get current position
  async getCurrentLocation(): Promise<{ latitude: number; longitude: number } | null> {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      
      const pos = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      this.latest = pos;
      return pos;
    } catch (error) {
      console.error('Location error:', error);
      return null;
    }
  }

  // Start watching location changes
  async startWatchingLocation(callback: (location: { latitude: number; longitude: number }) => void): Promise<boolean> {
    if (this.subscription !== null) {
      return false; // Already watching
    }

    try {
      this.subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 1000, // poll often to keep latest
          distanceInterval: 1, // minimal distance to capture subtle moves
        },
        (location) => {
          this.latest = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          };
        }
      );

      // Strict 3-second tick using latest known position
      if (!this.timer) {
        this.timer = setInterval(() => {
          if (this.latest) {
            callback(this.latest);
          }
        }, 3000);
      }

      return this.subscription !== null;
    } catch (error) {
      console.error('Watch location error:', error);
      return false;
    }
  }

  // Stop watching location
  stopWatchingLocation(): void {
    if (this.subscription !== null) {
      this.subscription.remove();
      this.subscription = null;
    }
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  // Check if currently watching location
  isWatchingLocation(): boolean {
    return this.subscription !== null;
  }
}

export default new LocationService();
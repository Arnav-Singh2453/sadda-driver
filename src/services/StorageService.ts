import * as SecureStore from 'expo-secure-store';

interface DriverData {
  vehicleNumber: string;
  driverName: string;
  routeId: string;
  contactNumber: string;
}

class StorageService {
  private readonly DRIVER_DATA_KEY = 'driver_data';
  private readonly AUTH_TOKEN_KEY = 'auth_token';

  // Save driver data after successful login
  async saveDriverData(driverData: DriverData): Promise<void> {
    try {
      const jsonData = JSON.stringify(driverData);
      await SecureStore.setItemAsync(this.DRIVER_DATA_KEY, jsonData);
    } catch (error) {
      console.error('Error saving driver data:', error);
      throw error;
    }
  }

  // Get saved driver data
  async getDriverData(): Promise<DriverData | null> {
    try {
      const jsonData = await SecureStore.getItemAsync(this.DRIVER_DATA_KEY);
      if (jsonData !== null) {
        return JSON.parse(jsonData);
      }
      return null;
    } catch (error) {
      console.error('Error getting driver data:', error);
      return null;
    }
  }

  // Save authentication token/flag
  async saveAuthToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(this.AUTH_TOKEN_KEY, token);
    } catch (error) {
      console.error('Error saving auth token:', error);
      throw error;
    }
  }

  // Get authentication token/flag
  async getAuthToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(this.AUTH_TOKEN_KEY);
    } catch (error) {
      console.error('Error getting auth token:', error);
      return null;
    }
  }

  // Clear all stored data (for logout)
  async clearAll(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(this.DRIVER_DATA_KEY);
      await SecureStore.deleteItemAsync(this.AUTH_TOKEN_KEY);
    } catch (error) {
      console.error('Error clearing storage:', error);
      throw error;
    }
  }

  // Check if user is logged in
  async isLoggedIn(): Promise<boolean> {
    try {
      const token = await this.getAuthToken();
      const driverData = await this.getDriverData();
      return token !== null && driverData !== null;
    } catch (error) {
      console.error('Error checking login status:', error);
      return false;
    }
  }
}

export default new StorageService();
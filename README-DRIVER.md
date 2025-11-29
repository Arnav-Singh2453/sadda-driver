# Driver Dashboard React Native App

A React Native application for driver location tracking with MongoDB integration. This app allows drivers to login and automatically track their location every 3 seconds, sending the data to a MongoDB database.

## Features

- 🚗 **Driver Authentication**: Secure login using vehicle number and password
- 📍 **Real-time Location Tracking**: GPS location tracking every 3 seconds
- 🗄️ **MongoDB Integration**: Direct connection to MongoDB Atlas database
- 💾 **Persistent Storage**: Remembers login state using AsyncStorage
- 📱 **Clean UI**: Modern, responsive interface for drivers

## Database Schema

### Drivers Collection
```javascript
{
  "vehicleNumber": "DL01AB1234",
  "password": "1234", 
  "driverName": "Rajesh Kumar",
  "routeId": "ROUTE001",
  "contactNumber": "+91-9876543210",
  "isActive": true,
  "lastLogin": "2025-09-21T09:52:11.354+00:00",
  "createdAt": "2025-09-20T12:22:48.974+00:00"
}
```

### Current Locations Collection
```javascript
{
  "longitude": 77.2090,
  "latitude": 28.6139,
  "vehicleNumber": "DL01AB1234",
  "driverName": "Rajesh Kumar",
  "timestamp": "2025-09-21T10:15:30.123+00:00"
}
```

## Prerequisites

- Node.js (v14 or higher)
- React Native development environment
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

## Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Install iOS dependencies** (iOS only):
   ```bash
   cd ios && pod install && cd ..
   ```

3. **Configure MongoDB**:
   - The app is pre-configured with the MongoDB URI
   - Ensure your MongoDB database has the `drivers` collection set up

## Running the App

### Android
```bash
npx react-native run-android
```

### iOS
```bash
npx react-native run-ios
```

## Usage

1. **Login**: Enter your vehicle number and password
2. **Automatic Tracking**: Once logged in, the app will:
   - Request location permissions
   - Start tracking your location every 3 seconds
   - Send location data to MongoDB
3. **Dashboard**: View your current location, tracking status, and driver information
4. **Logout**: Stop tracking and logout securely

## Project Structure

```
src/
├── components/
│   ├── LoginScreen.tsx       # Driver login interface
│   └── DashboardScreen.tsx   # Main dashboard with location tracking
├── services/
│   ├── DatabaseService.ts    # MongoDB operations
│   ├── LocationService.ts    # GPS location handling
│   └── StorageService.ts     # Local data persistence
```

## Key Dependencies

- **mongodb**: Direct MongoDB connection
- **react-native-geolocation-service**: GPS location tracking
- **react-native-permissions**: Location permission handling  
- **@react-native-async-storage/async-storage**: Local data storage

## Permissions

The app requires the following permissions:
- **Location Access**: For GPS tracking
- **Internet**: For MongoDB connectivity

## Database Configuration

The app connects to MongoDB Atlas with the following URI:
```
mongodb+srv://bora:arnav@cluster0.viblu0y.mongodb.net/sih-tracking?retryWrites=true&w=majority&appName=Cluster0
```

## Troubleshooting

1. **Location not working**: Ensure location permissions are granted
2. **Database connection issues**: Check internet connectivity
3. **Build errors**: Run `npm install` and rebuild the project

## Development

To modify the location update interval, update the interval in `LocationService.ts`:
```typescript
interval: 3000, // Update every 3 seconds
```

## Support

For issues and questions, please check the logs in the app or contact the development team.
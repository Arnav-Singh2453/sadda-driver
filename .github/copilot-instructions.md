# Driver Dashboard React Native App with Expo

This React Native app provides a driver dashboard with MongoDB integration for real-time location tracking, now running on Expo for easier development and testing.

## Project Requirements
- React Native driver dashboard app with Expo
- MongoDB integration with URI: mongodb+srv://bora:arnav@cluster0.viblu0y.mongodb.net/sih-tracking?retryWrites=true&w=majority&appName=Cluster0
- Driver login system using 'drivers' collection
- Real-time location tracking (ping every 3 seconds) to 'currentlocations' collection

## Features
- Driver authentication with vehicle number and password
- Real-time GPS location tracking using Expo Location
- Location data sent to MongoDB every 3 seconds
- Driver dashboard interface
- Secure data storage with Expo SecureStore

## Progress Checklist
- [x] Verify that the copilot-instructions.md file in the .github directory is created.
- [x] Clarify Project Requirements - React Native driver tracking app with MongoDB
- [x] Scaffold the Project - React Native project created with TypeScript
- [x] Customize the Project - Added MongoDB services, location tracking, login/dashboard screens
- [x] Install Required Extensions - No additional extensions required
- [x] Compile the Project - Dependencies installed, TypeScript compilation successful
- [x] Create and Run Task - Expo development server task created
- [x] Launch the Project - Expo development server running on port 8082
- [x] Ensure Documentation is Complete - README-DRIVER.md created

## Expo Setup Complete
- [x] Installed Expo SDK
- [x] Updated LocationService to use expo-location
- [x] Updated StorageService to use expo-secure-store
- [x] Configured app.json with permissions and plugins
- [x] Updated package.json scripts for Expo
- [x] Created Expo development server task

## Created Files
- src/services/DatabaseService.ts - MongoDB operations
- src/services/LocationService.ts - GPS tracking functionality (Expo compatible)
- src/services/StorageService.ts - Local data persistence (Expo SecureStore)
- src/components/LoginScreen.tsx - Driver login interface
- src/components/DashboardScreen.tsx - Main tracking dashboard
- Updated App.tsx with navigation logic
- app.json with Expo configuration and permissions
- README-DRIVER.md with complete documentation

## How to Run with Expo
1. Expo development server is running on port 8082
2. Scan QR code with Expo Go app on your phone
3. Or press 'a' to open Android emulator
4. Or press 'w' to open web version
5. Test with sample credentials (DL01AB1234 / 1234)
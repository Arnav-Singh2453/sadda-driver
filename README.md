# Driver Dashboard - React Native App

A React Native driver dashboard application built with Expo that connects to MongoDB Atlas for driver authentication and real-time location tracking.

## Features

- **Driver Authentication**: Login with vehicle number and password
- **Real-time Location Tracking**: Automatic location updates every 3 seconds
- **MongoDB Integration**: Supports both MongoDB Atlas Data API and direct connection via proxy server
- **Cross-platform**: Works on Android and iOS via Expo Go

## Project Structure

```
├── src/
│   ├── components/
│   │   ├── LoginScreen.tsx      # Driver login interface
│   │   └── DashboardScreen.tsx  # Location tracking dashboard
│   └── services/
│       ├── DatabaseService.ts   # MongoDB operations
│       ├── LocationService.ts   # GPS location handling
│       └── StorageService.ts    # Secure local storage
├── server/                      # Express proxy server (optional)
│   ├── src/index.ts            # Proxy server for direct MongoDB connection
│   └── package.json            # Server dependencies
└── app.json                    # Expo configuration
```

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure MongoDB Connection

You have two options for MongoDB connectivity:

#### Option A: Atlas Data API (Recommended for production)
1. Enable Data API in your MongoDB Atlas cluster
2. Create an API key with appropriate permissions
3. Update `app.json`:

```json
{
  "expo": {
    "extra": {
      "mongo": {
        "dataApiUrl": "https://data.mongodb-api.com/app/YOUR_APP_ID/endpoint/data/v1",
        "apiKey": "YOUR_API_KEY",
        "database": "sih-tracking",
        "dataSource": "Cluster0"
      }
    }
  }
}
```

#### Option B: Proxy Server (For development)
1. Copy `server/.env.example` to `server/.env`
2. Add your MongoDB connection string:

```env
MONGODB_URI=your_mongodb_connection_string
DB_NAME=sih-tracking
PORT=4000
```

3. Start the proxy server:

```bash
cd server
npm install
npm run dev
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [docs](https://reactnative.dev/docs/getting-started).

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.

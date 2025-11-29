# Driver Dashboard Proxy Server

A minimal Express proxy that lets the Expo app talk to MongoDB using your URI.

## Setup

1. Copy `.env.example` to `.env` and set `MONGODB_URI`.
2. Install deps and run:

```powershell
cd server
npm install
npm run dev
```

The server listens on http://localhost:4000 by default.

## Endpoints
- POST /login { vehicleNumber, password }
- POST /location { longitude, latitude, vehicleNumber, driverName }

## Mobile App Config
Optionally set `expo.extra.mongo.proxyUrl` in app.json, e.g.:

```json
{
  "expo": {
    "extra": { "mongo": { "proxyUrl": "http://<YOUR_LAN_IP>:4000" } }
  }
}
```

Use your LAN IP instead of localhost for real devices.
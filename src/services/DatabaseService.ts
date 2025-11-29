import Constants from 'expo-constants';

type DriverDoc = {
  vehicleNumber: string;
  password: string;
  driverName: string;
  routeId: string;
  contactNumber: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt?: string;
};

type LocationDoc = {
  longitude: number;
  latitude: number;
  vehicleNumber: string;
  driverName: string;
  timestamp?: string;
  busNumber?: string;
};

const extra = (Constants.expoConfig as any)?.extra ?? (Constants.manifest as any)?.extra ?? {};
const mongoCfg = extra?.mongo ?? {};

const DATA_API_URL: string | undefined = mongoCfg.dataApiUrl; // e.g. https://data.mongodb-api.com/app/<APP_ID>/endpoint/data/v1
const API_KEY: string | undefined = mongoCfg.apiKey; // Atlas Data API Key
const DATABASE: string = mongoCfg.database || 'sih-tracking';
const DATA_SOURCE: string = mongoCfg.dataSource || 'Cluster0';
const PROXY_BASE: string | undefined = mongoCfg.proxyUrl; // e.g. http://192.168.1.10:4000

async function fetchWithTimeout(input: string, init: RequestInit & { timeoutMs?: number } = {}) {
  const { timeoutMs = 7000, ...rest } = init;
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...rest, signal: controller.signal as any });
  } finally {
    clearTimeout(t);
  }
}

async function dataApi<T = any>(path: string, body: Record<string, any>): Promise<T> {
  if (!DATA_API_URL || !API_KEY) {
    throw new Error('MongoDB Data API is not configured. Please set expo.extra.mongo.dataApiUrl and expo.extra.mongo.apiKey in app.json');
  }
  const res = await fetch(`${DATA_API_URL}/action/${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'api-key': API_KEY,
    },
    body: JSON.stringify({
      dataSource: DATA_SOURCE,
      database: DATABASE,
      ...body,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Data API error (${res.status}): ${text}`);
  }
  return res.json() as Promise<T>;
}

function getHostFromExpo(): string | null {
  try {
    // SDK 48+: debuggerHost is available on manifest for dev
    const dbg = (Constants as any)?.manifest?.debuggerHost as string | undefined;
    if (dbg) return dbg.split(':')[0];
    const hostUri = (Constants as any)?.expoConfig?.hostUri as string | undefined;
    if (hostUri) return hostUri.split(':')[0];
  } catch {}
  return null;
}

function getProxyBase(): string | null {
  if (PROXY_BASE && PROXY_BASE.trim().length > 0) return PROXY_BASE;
  const host = getHostFromExpo();
  if (!host) return null;
  return `http://${host}:4000`;
}

async function proxyPost<T = any>(endpoint: string, payload: any): Promise<T> {
  const base = getProxyBase();
  if (!base) throw new Error('Proxy server URL is not configured. Set expo.extra.mongo.proxyUrl or ensure dev host detection works.');
  const res = await fetch(`${base}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    let detail = '';
    try {
      const j = await res.json();
      detail = JSON.stringify(j);
    } catch {
      detail = await res.text();
    }
    throw new Error(`Proxy error (${res.status}): ${detail}`);
  }
  return res.json() as Promise<T>;
}

class DatabaseService {
  // No-ops kept for API compatibility
  async connect() { return; }
  async disconnect() { return; }

  // Authenticate driver with vehicle number and password
  async authenticateDriver(vehicleNumber: string, password: string): Promise<DriverDoc | null> {
    try {
      const base = getProxyBase();
      if (base) {
        const driver = await proxyPost<DriverDoc>('/login', { vehicleNumber, password });
        return driver ?? null;
      }

      // Fallback to Data API
      const findResp = await dataApi<{ document?: DriverDoc }>('findOne', {
        collection: 'drivers',
        filter: { vehicleNumber, password, isActive: true },
      });
      const driver = findResp.document;
      if (!driver) return null;
      dataApi('updateOne', {
        collection: 'drivers',
        filter: { vehicleNumber },
        update: { $set: { lastLogin: new Date().toISOString() } },
      }).catch(() => {});
      return driver;
    } catch (error) {
      console.error('Authentication error:', error);
      throw error;
    }
  }

  // Insert current location data (optional)
  async insertCurrentLocation(locationData: LocationDoc) {
    try {
      const resp = await dataApi('insertOne', {
        collection: 'currentlocations',
        document: { ...locationData, timestamp: new Date().toISOString() },
      });
      return resp;
    } catch (error) {
      console.error('Location insert error:', error);
      throw error;
    }
  }

  // Upsert current location for a driver
  async updateCurrentLocation(locationData: LocationDoc) {
    try {
      const base = getProxyBase();
      if (base) {
        // send both fields to satisfy unique index on busNumber if present
        const id = locationData.vehicleNumber;
        return await proxyPost('/location', { ...locationData, busNumber: id });
      }
      // Fallback to Data API upsert
      const resp = await dataApi('updateOne', {
        collection: 'currentlocations',
        filter: { $or: [ { vehicleNumber: locationData.vehicleNumber }, { busNumber: locationData.vehicleNumber } ] },
        update: {
          $set: {
            longitude: locationData.longitude,
            latitude: locationData.latitude,
            driverName: locationData.driverName,
            vehicleNumber: locationData.vehicleNumber,
            busNumber: locationData.vehicleNumber,
            timestamp: new Date().toISOString(),
          },
        },
        upsert: true,
      });
      return resp;
    } catch (error) {
      console.error('Location update error:', error);
      throw error;
    }
  }
}

export default new DatabaseService();
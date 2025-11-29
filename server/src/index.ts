import express, { Request, Response } from 'express';
import cors from 'cors';
import { MongoClient, Db } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;
const DB_NAME = process.env.DB_NAME || 'sih-tracking';
const PORT = process.env.PORT || 4000;

if (!MONGODB_URI) {
  console.error('Missing MONGODB_URI in environment');
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json());

const client = new MongoClient(MONGODB_URI);
let db: Db | null = null;

async function ensureConnected() {
  if (!db) {
    await client.connect();
    db = client.db(DB_NAME);
    console.log('Connected to MongoDB');
  }
}

app.get('/health', async (_req: Request, res: Response) => {
  try {
    await ensureConnected();
    res.json({ ok: true });
  } catch (e: any) {
    res.status(500).json({ error: 'Server error', detail: e?.message });
  }
});

app.post('/login', async (req: Request, res: Response) => {
  const { vehicleNumber, password } = req.body || {};
  if (!vehicleNumber || !password) return res.status(400).json({ error: 'Missing credentials' });
  try {
    await ensureConnected();
    const driver = await db!.collection('drivers').findOne({ vehicleNumber, password, isActive: true });
    if (!driver) return res.status(401).json({ error: 'Invalid credentials' });
    await db!.collection('drivers').updateOne({ _id: driver._id }, { $set: { lastLogin: new Date() } });
    const { password: _pw, ...safe } = driver as any;
    res.json(safe);
  } catch (e: any) {
    console.error('Login error:', e);
    res.status(500).json({ error: 'Server error', detail: e?.message });
  }
});

app.post('/location', async (req: Request, res: Response) => {
  const { longitude, latitude, vehicleNumber, busNumber, driverName } = req.body || {};
  const id = vehicleNumber || busNumber; // accept either, prefer vehicleNumber
  if (
    typeof longitude !== 'number' ||
    typeof latitude !== 'number' ||
    !id ||
    !driverName
  ) {
    return res.status(400).json({ error: 'Invalid payload' });
  }
  try {
    await ensureConnected();
    await db!.collection('currentlocations').updateOne(
      { $or: [ { vehicleNumber: id }, { busNumber: id } ] },
      {
        $set: {
          longitude,
          latitude,
          driverName,
          vehicleNumber: id,
          busNumber: id,
          timestamp: new Date(),
        },
      },
      { upsert: true }
    );
    res.json({ ok: true });
  } catch (e: any) {
    console.error('Location error:', e);
    res.status(500).json({ error: 'Server error', detail: e?.message });
  }
});

app.listen(Number(PORT), '0.0.0.0', () => console.log(`Proxy server listening on http://0.0.0.0:${PORT}`));

process.on('SIGINT', async () => {
  try {
    await client.close();
  } catch {}
  process.exit(0);
});

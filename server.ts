import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { createServer as createViteServer } from 'vite';
import {
  DEFAULT_SALON_CONFIG,
  SalonConfig,
  BookingRequest,
  ServiceItem,
  GalleryItem,
  WorkingHour,
  isSafeUrl,
} from './src/config/salonConfig.ts';

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const CONFIG_FILE = path.join(DATA_DIR, 'salon-config.json');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');
const ADMIN_AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json');

const SESSION_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

interface AdminAuthRecord {
  salt: string;
  hash: string;
  createdAt: string;
}

const bookingRateMap = new Map<string, { count: number; resetAt: number }>();

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readJsonFile<T>(filePath: string): Promise<T | null> {
  try {
    const raw = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
  await ensureDataDir();
  const tmpPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  await fs.rename(tmpPath, filePath);
}

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function hashPasscode(passcode: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyHash(passcode: string, record: AdminAuthRecord): boolean {
  const derived = crypto.scryptSync(passcode, record.salt, 64);
  const expected = Buffer.from(record.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function verifyEnvPasscode(input: string, envPasscode: string): boolean {
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(a, b);
}

function signToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      iat: Date.now(),
      exp: Date.now() + 12 * 60 * 60 * 1000,
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token || !verifyToken(token)) {
    res.status(401).json({ error: 'نشست مدیریت معتبر نیست. لطفاً دوباره وارد شوید.' });
    return;
  }
  next();
}

function cleanText(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen);
}

function sanitizeConfig(raw: unknown): SalonConfig | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const logoImage = cleanText(obj.logoImage, 2_000_000, '');
  const heroImage = cleanText(obj.heroImage, 2_000_000, DEFAULT_SALON_CONFIG.heroImage);
  const aboutImage = cleanText(obj.aboutImage, 2_000_000, DEFAULT_SALON_CONFIG.aboutImage);
  const mapUrl = cleanText(obj.mapUrl, 1000, DEFAULT_SALON_CONFIG.mapUrl);

  if (!isSafeUrl(logoImage, true) || !isSafeUrl(heroImage, true) || !isSafeUrl(aboutImage, true)) {
    return null;
  }
  if (!isSafeUrl(mapUrl, false)) {
    return null;
  }

  const rawHours = Array.isArray(obj.workingHours) ? obj.workingHours.slice(0, 14) : DEFAULT_SALON_CONFIG.workingHours;
  const workingHours: WorkingHour[] = rawHours
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item, idx) => ({
      id: cleanText(item.id, 60, `wh-${idx}`),
      day: cleanText(item.day, 80, ''),
      hours: cleanText(item.hours, 80, ''),
      isClosed: Boolean(item.isClosed),
    }))
    .filter((w) => w.day.length > 0 && w.hours.length > 0);

  const rawServices = Array.isArray(obj.services) ? obj.services.slice(0, 30) : DEFAULT_SALON_CONFIG.services;
  const services: ServiceItem[] = [];
  for (let i = 0; i < rawServices.length; i++) {
    const item = rawServices[i];
    if (!item || typeof item !== 'object') continue;
    const s = item as Record<string, unknown>;
    const img = cleanText(s.image, 2_000_000, DEFAULT_SALON_CONFIG.services[0].image);
    if (!isSafeUrl(img, true)) return null;
    const name = cleanText(s.name, 120, '');
    if (!name) continue;
    services.push({
      id: cleanText(s.id, 60, `srv-${Date.now()}-${i}`),
      name,
      category: cleanText(s.category, 60, 'سایر خدمات'),
      description: cleanText(s.description, 500, ''),
      price: cleanText(s.price, 80, 'تماس بگیرید'),
      duration: cleanText(s.duration, 50, ''),
      image: img,
    });
  }

  const rawGallery = Array.isArray(obj.gallery) ? obj.gallery.slice(0, 40) : DEFAULT_SALON_CONFIG.gallery;
  const gallery: GalleryItem[] = [];
  for (let i = 0; i < rawGallery.length; i++) {
    const item = rawGallery[i];
    if (!item || typeof item !== 'object') continue;
    const g = item as Record<string, unknown>;
    const img = cleanText(g.image, 2_000_000, '');
    if (!img || !isSafeUrl(img, true)) return null;
    gallery.push({
      id: cleanText(g.id, 60, `gal-${Date.now()}-${i}`),
      title: cleanText(g.title, 120, 'نمونه‌کار سالن'),
      category: cleanText(g.category, 60, 'گالری'),
      image: img,
    });
  }

  return {
    salonName: cleanText(obj.salonName, 100, DEFAULT_SALON_CONFIG.salonName) || DEFAULT_SALON_CONFIG.salonName,
    salonSubtitle: cleanText(obj.salonSubtitle, 160, DEFAULT_SALON_CONFIG.salonSubtitle),
    logoImage,
    heroImage,
    heroTagline: cleanText(obj.heroTagline, 200, DEFAULT_SALON_CONFIG.heroTagline),
    heroDescription: cleanText(obj.heroDescription, 600, DEFAULT_SALON_CONFIG.heroDescription),
    aboutImage,
    aboutTitle: cleanText(obj.aboutTitle, 140, DEFAULT_SALON_CONFIG.aboutTitle),
    aboutText: cleanText(obj.aboutText, 1000, DEFAULT_SALON_CONFIG.aboutText),
    phone: cleanText(obj.phone, 40, ''),
    whatsappId: cleanText(obj.whatsappId, 80, DEFAULT_SALON_CONFIG.whatsappId) || DEFAULT_SALON_CONFIG.whatsappId,
    whatsappPhone: cleanText(obj.whatsappPhone, 30, ''),
    telegramId: cleanText(obj.telegramId, 80, DEFAULT_SALON_CONFIG.telegramId) || DEFAULT_SALON_CONFIG.telegramId,
    mainUsername: cleanText(obj.mainUsername, 80, DEFAULT_SALON_CONFIG.mainUsername) || DEFAULT_SALON_CONFIG.mainUsername,
    address: cleanText(obj.address, 250, DEFAULT_SALON_CONFIG.address) || DEFAULT_SALON_CONFIG.address,
    mapUrl,
    mapEmbedQuery: cleanText(obj.mapEmbedQuery, 200, DEFAULT_SALON_CONFIG.mapEmbedQuery),
    workingHours: workingHours.length > 0 ? workingHours : DEFAULT_SALON_CONFIG.workingHours,
    services,
    gallery,
  };
}

async function getStoredConfig(): Promise<SalonConfig> {
  const stored = await readJsonFile<SalonConfig>(CONFIG_FILE);
  if (!stored) return DEFAULT_SALON_CONFIG;
  return {
    ...DEFAULT_SALON_CONFIG,
    ...stored,
  };
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '6mb' }));

  app.get('/api/config', async (_req: Request, res: Response) => {
    const config = await getStoredConfig();
    res.json(config);
  });

  app.get('/api/admin/status', async (_req: Request, res: Response) => {
    const envPass = getEnvPasscode();
    if (envPass) {
      res.json({ configured: true, source: 'env' });
      return;
    }
    const authRecord = await readJsonFile<AdminAuthRecord>(ADMIN_AUTH_FILE);
    if (authRecord?.hash) {
      res.json({ configured: true, source: 'claimed' });
      return;
    }
    res.json({ configured: false, source: 'unclaimed' });
  });

  app.post('/api/admin/bootstrap', async (req: Request, res: Response) => {
    const envPass = getEnvPasscode();
    if (envPass) {
      res.status(409).json({ error: 'رمز مدیریت قبلاً در تنظیمات سرور تعریف شده است.' });
      return;
    }
    const existing = await readJsonFile<AdminAuthRecord>(ADMIN_AUTH_FILE);
    if (existing?.hash) {
      res.status(409).json({ error: 'رمز مدیریت قبلاً ثبت شده است.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 100) {
      res.status(400).json({ error: 'رمز عبور باید بین ۶ تا ۱۰۰ کاراکتر باشد.' });
      return;
    }
    const hashed = hashPasscode(passcode);
    await writeJsonAtomic(ADMIN_AUTH_FILE, {
      salt: hashed.salt,
      hash: hashed.hash,
      createdAt: new Date().toISOString(),
    });
    const token = signToken();
    res.json({ ok: true, token });
  });

  app.post('/api/admin/login', async (req: Request, res: Response) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'لطفاً رمز عبور مدیریت را وارد کنید.' });
      return;
    }
    const envPass = getEnvPasscode();
    if (envPass) {
      if (!verifyEnvPasscode(passcode, envPass)) {
        res.status(401).json({ error: 'رمز عبور نامعتبر است.' });
        return;
      }
      res.json({ ok: true, token: signToken() });
      return;
    }
    const authRecord = await readJsonFile<AdminAuthRecord>(ADMIN_AUTH_FILE);
    if (!authRecord?.hash || !verifyHash(passcode, authRecord)) {
      res.status(401).json({ error: 'رمز عبور نامعتبر است.' });
      return;
    }
    res.json({ ok: true, token: signToken() });
  });

  app.put('/api/config', requireAdmin, async (req: Request, res: Response) => {
    const sanitized = sanitizeConfig(req.body);
    if (!sanitized) {
      res.status(400).json({ error: 'داده‌ها یا نشانی‌های واردشده معتبر نیستند.' });
      return;
    }
    await writeJsonAtomic(CONFIG_FILE, sanitized);
    res.json({ ok: true, config: sanitized });
  });

  app.post('/api/config/reset', requireAdmin, async (_req: Request, res: Response) => {
    await writeJsonAtomic(CONFIG_FILE, DEFAULT_SALON_CONFIG);
    res.json({ ok: true, config: DEFAULT_SALON_CONFIG });
  });

  app.post('/api/bookings', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    const now = Date.now();
    const record = bookingRateMap.get(ip);
    if (record && record.resetAt > now && record.count >= 10) {
      res.status(429).json({ error: 'تعداد درخواست‌ها زیاد است. لطفاً کمی بعد دوباره تلاش کنید.' });
      return;
    }
    if (!record || record.resetAt <= now) {
      bookingRateMap.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
    } else {
      record.count += 1;
    }

    const customerName = cleanText(req.body?.customerName, 80, '');
    const phone = cleanText(req.body?.phone, 30, '');
    const serviceName = cleanText(req.body?.serviceName, 120, '');
    const preferredDate = cleanText(req.body?.preferredDate, 80, '');
    const notes = cleanText(req.body?.notes, 400, '');

    if (customerName.length < 2 || phone.length < 8 || !serviceName) {
      res.status(400).json({ error: 'لطفاً نام، شماره تماس معتبر و نوع خدمت را وارد کنید.' });
      return;
    }

    const booking: BookingRequest = {
      id: `bk-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      customerName,
      phone,
      serviceName,
      preferredDate,
      notes,
      createdAt: new Date().toISOString(),
    };

    const existing = (await readJsonFile<BookingRequest[]>(BOOKINGS_FILE)) || [];
    const updated = [booking, ...existing].slice(0, 200);
    await writeJsonAtomic(BOOKINGS_FILE, updated);
    res.status(201).json({ ok: true, booking });
  });

  app.get('/api/bookings', requireAdmin, async (_req: Request, res: Response) => {
    const existing = (await readJsonFile<BookingRequest[]>(BOOKINGS_FILE)) || [];
    res.json(existing);
  });

  app.delete('/api/bookings/:id', requireAdmin, async (req: Request, res: Response) => {
    const id = cleanText(req.params.id, 80, '');
    const existing = (await readJsonFile<BookingRequest[]>(BOOKINGS_FILE)) || [];
    const updated = existing.filter((b) => b.id !== id);
    await writeJsonAtomic(BOOKINGS_FILE, updated);
    res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sama Beauty Salon server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

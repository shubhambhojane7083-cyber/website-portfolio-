import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config();
import crypto from 'node:crypto';
import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import {
  checkRateLimit,
  clearSessionCookie,
  createSessionToken,
  extractSessionToken,
  getEnvAdminConfig,
  isSafeUrl,
  passesCsrfCheck,
  revokeSessionToken,
  setSessionCookie,
  timingSafeStringEqual,
  verifySessionToken,
  type SessionPayload,
} from './server/auth.ts';
import {
  findSupabaseUserIdByEmail,
  hasSupabaseAdmin,
  sendSupabasePasswordReset,
  updateSupabaseUserPassword,
  verifySupabaseAdmin,
} from './server/supabaseAuth.ts';
import {
  buildAdminPayload,
  buildPublicPayload,
  deleteUploadedImage,
  getSupabaseClient,
  initStore,
  isSupabaseConfigured,
  publicMediaUrl,
  readDatabase,
  saveUploadedImage,
  updateDatabase,
} from './server/store.ts';
import type {
  AboutContent,
  ContactConfig,
  HeroContent,
  ProjectItem,
  ServiceItem,
  SiteSettings,
  SkillItem,
  SocialLinkItem,
  StatisticItem,
  TestimonialItem,
  WorkProcessStep,
} from '../shared/portfolioTypes.ts';

interface AuthenticatedRequest extends Request {
  adminSession?: SessionPayload;
}

const PORT = Number(process.env.PORT || 3000);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function sanitizeText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function sanitizeStringArray(val: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => sanitizeText(item, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function validateSafeLinks(urls: Array<string | undefined>): boolean {
  return urls.every((u) => isSafeUrl(u || '', true));
}

function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const token = extractSessionToken(req);
  const session = token ? verifySessionToken(token) : null;
  if (!session) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  if (!passesCsrfCheck(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  req.adminSession = session;
  next();
}

function getClientKey(req: Request, scope: string): string {
  const ip =
    (typeof req.headers['x-forwarded-for'] === 'string'
      ? req.headers['x-forwarded-for'].split(',')[0].trim()
      : req.ip) || 'unknown';
  return `${scope}:${ip}`;
}

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);

  // CORS: allow the deployed frontend origin(s) with credentials.
  // Configure FRONTEND_URL on Render (comma-separated for multiple origins).
  const allowedOrigins = (process.env.FRONTEND_URL || '')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  const isDev = process.env.NODE_ENV !== 'production';

  app.use((req: Request, res: Response, next: NextFunction) => {
    const origin = req.headers.origin;
    const allowed =
      origin &&
      (allowedOrigins.includes(origin.replace(/\/+$/, '')) ||
        (isDev && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)));
    if (allowed) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Vary', 'Origin');
    }
    if (req.method === 'OPTIONS') {
      res.setHeader(
        'Access-Control-Allow-Methods',
        'GET,POST,PUT,PATCH,DELETE,OPTIONS'
      );
      res.setHeader(
        'Access-Control-Allow-Headers',
        'Content-Type,Authorization,X-Requested-With'
      );
      res.status(204).end();
      return;
    }
    next();
  });

  // Larger JSON body strictly scoped for base64 image uploads
  app.use('/api/admin/media', express.json({ limit: '6mb' }));
  app.use(express.json({ limit: '512kb' }));

  // Load portfolio data from Supabase before accepting requests
  await initStore();
  readDatabase();

  // ---------------------------------------------------------------------------
  // PUBLIC ROUTES
  // ---------------------------------------------------------------------------

  app.get('/api/portfolio', (_req: Request, res: Response) => {
    const db = readDatabase();
    res.setHeader('Cache-Control', 'no-store');
    res.json(buildPublicPayload(db));
  });

  app.get('/api/media/:filename', (req: Request, res: Response) => {
    const filename = String(req.params.filename || '');
    if (!/^[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.test(filename)) {
      res.status(404).json({ error: 'Image not found.' });
      return;
    }
    res.redirect(302, publicMediaUrl(filename));
  });

  app.post('/api/contact', async (req: Request, res: Response) => {
    if (!checkRateLimit(getClientKey(req, 'contact'), 8, 10 * 60 * 1000)) {
      res
        .status(429)
        .json({ error: 'Too many submissions. Please try again in a few minutes.' });
      return;
    }

    const fullName = sanitizeText(req.body?.fullName, 120);
    const email = sanitizeText(req.body?.email, 160);
    const projectType = sanitizeText(req.body?.projectType, 120);
    const budgetRange = sanitizeText(req.body?.budgetRange, 100) || 'Not specified';
    const message = sanitizeText(req.body?.message, 3000);

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!EMAIL_RE.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!projectType) {
      res.status(400).json({ error: 'Please select a project type.' });
      return;
    }
    if (message.length < 15) {
      res
        .status(400)
        .json({ error: 'Please include a short message (at least 15 characters).' });
      return;
    }

    const saved = await updateDatabase((db) => {
      const entry = {
        id: crypto.randomUUID(),
        fullName,
        email,
        projectType,
        budgetRange,
        message,
        createdAt: new Date().toISOString(),
        read: false,
      };
      db.contact_messages.unshift(entry);
      return entry;
    });

    res.status(201).json({
      success: true,
      id: saved.id,
      createdAt: saved.createdAt,
      message: 'Your message has been delivered to the portfolio inbox.',
    });
  });

  // ---------------------------------------------------------------------------
  // ADMIN AUTH ROUTES
  // ---------------------------------------------------------------------------

  app.get('/api/admin/auth/status', async (req: Request, res: Response) => {
    const envAdmin = getEnvAdminConfig();
    const supabaseConfigured = await hasSupabaseAdmin().catch(() => false);
    const token = extractSessionToken(req);
    const session = token ? verifySessionToken(token) : null;

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      configured: Boolean(envAdmin || supabaseConfigured),
      envManaged: Boolean(envAdmin),
      authenticated: Boolean(session),
      user: session ? { email: session.email, name: session.name } : null,
    });
  });

  app.post('/api/admin/auth/login', async (req: Request, res: Response) => {
    if (!checkRateLimit(getClientKey(req, 'login'), 12, 10 * 60 * 1000)) {
      res
        .status(429)
        .json({ error: 'Too many login attempts. Please wait 10 minutes.' });
      return;
    }

    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const rememberMe = Boolean(req.body?.rememberMe);

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    // Primary path: authenticate directly against Supabase Auth and verify
    // the admin role (app_metadata.role === 'admin' or the env admin email).
    if (isSupabaseConfigured()) {
      let admin;
      try {
        admin = await verifySupabaseAdmin(email, password);
      } catch {
        admin = null;
      }
      if (!admin) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const { token, maxAgeMs } = createSessionToken(
        admin.email,
        admin.name,
        rememberMe
      );
      setSessionCookie(res, token, maxAgeMs, rememberMe);
      res.json({
        authenticated: true,
        token,
        user: { email: admin.email, name: admin.name },
      });
      return;
    }

    // Fallback: env-managed admin credentials, only when Supabase Auth is
    // not configured at all.
    const envAdmin = getEnvAdminConfig();
    if (!envAdmin) {
      res.status(503).json({
        error: 'Admin authentication is not configured on the server.',
      });
      return;
    }
    const emailOk = timingSafeStringEqual(
      email,
      envAdmin.email.toLowerCase()
    );
    const passOk = timingSafeStringEqual(password, envAdmin.password);
    if (!emailOk || !passOk) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const { token, maxAgeMs } = createSessionToken(
      envAdmin.email.toLowerCase(),
      'Admin',
      rememberMe
    );
    setSessionCookie(res, token, maxAgeMs, rememberMe);
    res.json({
      authenticated: true,
      token,
      user: { email: envAdmin.email.toLowerCase(), name: 'Admin' },
    });
  });

  app.post('/api/admin/auth/logout', async (req: Request, res: Response) => {
    const token = extractSessionToken(req);
    if (token) {
      revokeSessionToken(token);
    }
    if (isSupabaseConfigured()) {
      try {
        await getSupabaseClient().auth.signOut();
      } catch {
        // Best-effort: local session is already revoked
      }
    }
    clearSessionCookie(res);
    res.json({ success: true });
  });

  app.post('/api/admin/auth/forgot-password', async (req: Request, res: Response) => {
    if (!checkRateLimit(getClientKey(req, 'forgot'), 5, 15 * 60 * 1000)) {
      res
        .status(429)
        .json({ error: 'Too many requests. Please wait before trying again.' });
      return;
    }
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    if (!EMAIL_RE.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    try {
      await sendSupabasePasswordReset(email);
      res.json({
        success: true,
        emailServiceConfigured: true,
        message:
          'If an admin account exists for this email, a password reset link has been sent. Check your inbox (and spam folder).',
      });
    } catch {
      res.json({
        success: true,
        emailServiceConfigured: false,
        message:
          'Password reset email could not be sent right now. You can also set ADMIN_EMAIL and ADMIN_PASSWORD in your environment variables, or ask the site owner to update credentials.',
      });
    }
  });

  app.post(
    '/api/admin/auth/change-password',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      if (getEnvAdminConfig()) {
        res.status(400).json({
          error:
            'Admin credentials are managed via environment variables (ADMIN_EMAIL / ADMIN_PASSWORD). Update them in Secrets to change the password.',
        });
        return;
      }

      const currentPassword =
        typeof req.body?.currentPassword === 'string'
          ? req.body.currentPassword
          : '';
      const newPassword =
        typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

      if (newPassword.length < 8) {
        res
          .status(400)
          .json({ error: 'New password must be at least 8 characters long.' });
        return;
      }

      // Verify the current password against Supabase Auth
      const session = req.adminSession;
      let currentAdmin;
      try {
        currentAdmin = await verifySupabaseAdmin(
          session!.email,
          currentPassword
        );
      } catch {
        currentAdmin = null;
      }
      if (!currentAdmin) {
        res.status(401).json({ error: 'Current password is incorrect.' });
        return;
      }

      const userId = await findSupabaseUserIdByEmail(session!.email);
      if (!userId) {
        res.status(400).json({ error: 'Admin user not found in Supabase Auth.' });
        return;
      }
      try {
        await updateSupabaseUserPassword(userId, newPassword);
      } catch (err) {
        res.status(400).json({
          error:
            err instanceof Error ? err.message : 'Unable to update password.',
        });
        return;
      }

      res.json({ success: true, message: 'Password updated successfully.' });
    }
  );

  // ---------------------------------------------------------------------------
  // PROTECTED ADMIN CMS ROUTES
  // ---------------------------------------------------------------------------

  app.get(
    '/api/admin/overview',
    requireAdmin,
    (_req: AuthenticatedRequest, res: Response) => {
      const db = readDatabase();
      res.setHeader('Cache-Control', 'no-store');
      res.json(buildAdminPayload(db));
    }
  );

  app.put(
    '/api/admin/hero',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      const body = req.body as Partial<HeroContent>;
      if (
        !validateSafeLinks([
          body.portraitUrl,
          body.primaryButtonHref,
          body.secondaryButtonHref,
        ])
      ) {
        res.status(400).json({ error: 'One or more URLs are invalid or unsafe.' });
        return;
      }

      const updated = await updateDatabase((db) => {
        db.hero_content = {
          greeting: sanitizeText(body.greeting ?? db.hero_content.greeting, 140),
          headline: sanitizeText(body.headline ?? db.hero_content.headline, 180),
          description: sanitizeText(
            body.description ?? db.hero_content.description,
            600
          ),
          availability: sanitizeText(
            body.availability ?? db.hero_content.availability,
            100
          ),
          portraitUrl: sanitizeText(
            body.portraitUrl ?? db.hero_content.portraitUrl,
            500
          ),
          portraitAlt: sanitizeText(
            body.portraitAlt ?? db.hero_content.portraitAlt,
            180
          ),
          captionTitle: sanitizeText(
            body.captionTitle ?? db.hero_content.captionTitle,
            100
          ),
          captionSubtitle: sanitizeText(
            body.captionSubtitle ?? db.hero_content.captionSubtitle,
            140
          ),
          captionLocation: sanitizeText(
            body.captionLocation ?? db.hero_content.captionLocation,
            80
          ),
          primaryButtonText: sanitizeText(
            body.primaryButtonText ?? db.hero_content.primaryButtonText,
            60
          ),
          primaryButtonHref: sanitizeText(
            body.primaryButtonHref ?? db.hero_content.primaryButtonHref,
            300
          ),
          secondaryButtonText: sanitizeText(
            body.secondaryButtonText ?? db.hero_content.secondaryButtonText,
            60
          ),
          secondaryButtonHref: sanitizeText(
            body.secondaryButtonHref ?? db.hero_content.secondaryButtonHref,
            300
          ),
          showAvailability: Boolean(
            body.showAvailability ?? db.hero_content.showAvailability
          ),
          showPortrait: Boolean(body.showPortrait ?? db.hero_content.showPortrait),
          showSocials: Boolean(body.showSocials ?? db.hero_content.showSocials),
          showSecondaryButton: Boolean(
            body.showSecondaryButton ?? db.hero_content.showSecondaryButton
          ),
        };
        return db.hero_content;
      });

      res.json({ success: true, data: updated });
    }
  );

  app.put(
    '/api/admin/about',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      const body = req.body as Partial<AboutContent>;
      if (!validateSafeLinks([body.portraitUrl])) {
        res.status(400).json({ error: 'Invalid profile image URL.' });
        return;
      }

      const updated = await updateDatabase((db) => {
        const achievements = Array.isArray(body.achievements)
          ? body.achievements
              .map((a) => ({
                id: sanitizeText(a.id, 60) || crypto.randomUUID(),
                title: sanitizeText(a.title, 100),
                description: sanitizeText(a.description, 300),
              }))
              .filter((a) => a.title)
              .slice(0, 12)
          : db.about_content.achievements;

        db.about_content = {
          eyebrow: sanitizeText(body.eyebrow ?? db.about_content.eyebrow, 60),
          heading: sanitizeText(body.heading ?? db.about_content.heading, 140),
          description: sanitizeText(
            body.description ?? db.about_content.description,
            1000
          ),
          extra: sanitizeText(body.extra ?? db.about_content.extra, 1000),
          experienceSummary: sanitizeText(
            body.experienceSummary ?? db.about_content.experienceSummary,
            240
          ),
          portraitUrl: sanitizeText(
            body.portraitUrl ?? db.about_content.portraitUrl,
            500
          ),
          editableNote: sanitizeText(
            body.editableNote ?? db.about_content.editableNote,
            200
          ),
          marqueeItems: Array.isArray(body.marqueeItems)
            ? sanitizeStringArray(body.marqueeItems, 16, 60)
            : db.about_content.marqueeItems,
          achievements,
        };
        return db.about_content;
      });

      res.json({ success: true, data: updated });
    }
  );

  app.put(
    '/api/admin/statistics',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      const items = req.body?.items;
      if (!Array.isArray(items)) {
        res.status(400).json({ error: 'Statistics list must be an array.' });
        return;
      }
      const updated = await updateDatabase((db) => {
        db.statistics = items.slice(0, 12).map((item: Partial<StatisticItem>, idx: number) => ({
          id: sanitizeText(item.id, 60) || crypto.randomUUID(),
          value: sanitizeText(item.value, 30),
          label: sanitizeText(item.label, 80),
          note: sanitizeText(item.note, 120),
          order: idx,
          visible: item.visible !== false,
        }));
        return db.statistics;
      });
      res.json({ success: true, data: updated });
    }
  );

  app.put(
    '/api/admin/services',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      const items = req.body?.items;
      if (!Array.isArray(items)) {
        res.status(400).json({ error: 'Services list must be an array.' });
        return;
      }
      const updated = await updateDatabase((db) => {
        db.services = items.slice(0, 20).map((item: Partial<ServiceItem>, idx: number) => ({
          id: sanitizeText(item.id, 60) || crypto.randomUUID(),
          number: sanitizeText(item.number, 10) || `${String(idx + 1).padStart(2, '0')}.`,
          title: sanitizeText(item.title, 100),
          description: sanitizeText(item.description, 400),
          deliverables: sanitizeText(item.deliverables, 160),
          icon: (sanitizeText(item.icon, 24) || 'globe') as ServiceItem['icon'],
          imageUrl: isSafeUrl(item.imageUrl || '', true)
            ? sanitizeText(item.imageUrl, 500)
            : '',
          order: idx,
          visible: item.visible !== false,
        }));
        return db.services;
      });
      res.json({ success: true, data: updated });
    }
  );

  app.post(
    '/api/admin/projects',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      const body = req.body as Partial<ProjectItem>;
      if (!validateSafeLinks([body.image, body.liveUrl, body.sourceUrl])) {
        res.status(400).json({ error: 'Invalid or unsafe URL in project payload.' });
        return;
      }
      const title = sanitizeText(body.title, 100);
      if (!title) {
        res.status(400).json({ error: 'Project title is required.' });
        return;
      }

      const created = await updateDatabase((db) => {
        const category =
          body.category === 'Websites' ||
          body.category === 'Applications' ||
          body.category === 'AI Projects'
            ? body.category
            : 'Websites';
        const project: ProjectItem = {
          id: crypto.randomUUID(),
          title,
          subtitle: sanitizeText(body.subtitle, 140),
          category,
          year: sanitizeText(body.year, 12) || String(new Date().getFullYear()),
          description: sanitizeText(body.description, 500),
          overview: sanitizeText(body.overview, 1600) || sanitizeText(body.description, 500),
          highlights: sanitizeStringArray(body.highlights, 10, 200),
          tags: sanitizeStringArray(body.tags, 12, 40),
          image: sanitizeText(body.image, 500),
          additionalImages: sanitizeStringArray(body.additionalImages, 8, 500).filter(
            (u) => isSafeUrl(u, false)
          ),
          imageAlt: sanitizeText(body.imageAlt, 180) || `${title} project preview`,
          visualType: body.visualType === 'rolex' ? 'rolex' : 'image',
          liveUrl: sanitizeText(body.liveUrl, 500),
          sourceUrl: sanitizeText(body.sourceUrl, 500),
          isPlaceholderLinks: Boolean(body.isPlaceholderLinks),
          featured: Boolean(body.featured),
          status: body.status === 'draft' ? 'draft' : 'published',
          order: db.projects.length,
        };
        db.projects.push(project);
        return project;
      });

      res.status(201).json({ success: true, data: created });
    }
  );

  app.put(
    '/api/admin/projects/:id',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      const id = String(req.params.id || '');
      const body = req.body as Partial<ProjectItem>;
      if (!validateSafeLinks([body.image, body.liveUrl, body.sourceUrl])) {
        res.status(400).json({ error: 'Invalid or unsafe URL in project payload.' });
        return;
      }

      const updated = await updateDatabase((db) => {
        const index = db.projects.findIndex((p) => p.id === id);
        if (index < 0) return null;
        const existing = db.projects[index];
        const category =
          body.category === 'Websites' ||
          body.category === 'Applications' ||
          body.category === 'AI Projects'
            ? body.category
            : existing.category;

        const next: ProjectItem = {
          ...existing,
          title: sanitizeText(body.title ?? existing.title, 100) || existing.title,
          subtitle: sanitizeText(body.subtitle ?? existing.subtitle, 140),
          category,
          year: sanitizeText(body.year ?? existing.year, 12),
          description: sanitizeText(body.description ?? existing.description, 500),
          overview: sanitizeText(body.overview ?? existing.overview, 1600),
          highlights: Array.isArray(body.highlights)
            ? sanitizeStringArray(body.highlights, 10, 200)
            : existing.highlights,
          tags: Array.isArray(body.tags)
            ? sanitizeStringArray(body.tags, 12, 40)
            : existing.tags,
          image: sanitizeText(body.image ?? existing.image, 500),
          additionalImages: Array.isArray(body.additionalImages)
            ? sanitizeStringArray(body.additionalImages, 8, 500).filter((u) =>
                isSafeUrl(u, false)
              )
            : existing.additionalImages,
          imageAlt: sanitizeText(body.imageAlt ?? existing.imageAlt, 180),
          visualType:
            body.visualType === 'rolex' || body.visualType === 'image'
              ? body.visualType
              : existing.visualType,
          liveUrl: sanitizeText(body.liveUrl ?? existing.liveUrl, 500),
          sourceUrl: sanitizeText(body.sourceUrl ?? existing.sourceUrl, 500),
          isPlaceholderLinks: Boolean(
            body.isPlaceholderLinks ?? existing.isPlaceholderLinks
          ),
          featured: Boolean(body.featured ?? existing.featured),
          status:
            body.status === 'draft' || body.status === 'published'
              ? body.status
              : existing.status,
          order:
            typeof body.order === 'number' && Number.isFinite(body.order)
              ? body.order
              : existing.order,
        };
        db.projects[index] = next;
        return next;
      });

      if (!updated) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      res.json({ success: true, data: updated });
    }
  );

  app.put(
    '/api/admin/projects-order',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      const orderedIds = Array.isArray(req.body?.orderedIds)
        ? req.body.orderedIds.map(String)
        : null;
      if (!orderedIds) {
        res.status(400).json({ error: 'orderedIds must be an array.' });
        return;
      }
      await updateDatabase((db) => {
        const orderMap = new Map<string, number>();
        orderedIds.forEach((id: string, idx: number) => orderMap.set(id, idx));
        db.projects.forEach((p) => {
          const pos = orderMap.get(p.id);
          if (pos !== undefined) p.order = pos;
        });
        db.projects.sort((a, b) => a.order - b.order);
      });
      res.json({ success: true });
    }
  );

  app.delete(
    '/api/admin/projects/:id',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      const id = String(req.params.id || '');
      const removed = await updateDatabase((db) => {
        const prev = db.projects.length;
        db.projects = db.projects.filter((p) => p.id !== id);
        db.projects.forEach((p, idx) => {
          p.order = idx;
        });
        return db.projects.length < prev;
      });
      if (!removed) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      res.json({ success: true });
    }
  );

  app.put(
    '/api/admin/skills',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      const items = req.body?.items;
      if (!Array.isArray(items)) {
        res.status(400).json({ error: 'Skills list must be an array.' });
        return;
      }
      const updated = await updateDatabase((db) => {
        db.skills = items.slice(0, 40).map((item: Partial<SkillItem>, idx: number) => ({
          id: sanitizeText(item.id, 60) || crypto.randomUUID(),
          name: sanitizeText(item.name, 60),
          group: sanitizeText(item.group, 80),
          level: Math.max(0, Math.min(100, Number(item.level ?? 70) || 0)),
          levelLabel: sanitizeText(item.levelLabel, 40) || 'Proficient',
          iconKey: (sanitizeText(item.iconKey, 24) || 'react') as SkillItem['iconKey'],
          order: idx,
          visible: item.visible !== false,
        }));
        return db.skills;
      });
      res.json({ success: true, data: updated });
    }
  );

  app.put(
    '/api/admin/process',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      const items = req.body?.items;
      if (!Array.isArray(items)) {
        res.status(400).json({ error: 'Work process list must be an array.' });
        return;
      }
      const updated = await updateDatabase((db) => {
        db.work_process = items
          .slice(0, 12)
          .map((item: Partial<WorkProcessStep>, idx: number) => ({
            id: sanitizeText(item.id, 60) || crypto.randomUUID(),
            number: sanitizeText(item.number, 8) || String(idx + 1).padStart(2, '0'),
            title: sanitizeText(item.title, 80),
            summary: sanitizeText(item.summary, 180),
            detail: sanitizeText(item.detail, 400),
            icon: (sanitizeText(item.icon, 24) || 'compass') as WorkProcessStep['icon'],
            order: idx,
            visible: item.visible !== false,
          }));
        return db.work_process;
      });
      res.json({ success: true, data: updated });
    }
  );

  app.put(
    '/api/admin/testimonials',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      const items = req.body?.items;
      if (!Array.isArray(items)) {
        res.status(400).json({ error: 'Testimonials list must be an array.' });
        return;
      }
      const updated = await updateDatabase((db) => {
        db.testimonials = items
          .slice(0, 20)
          .map((item: Partial<TestimonialItem>, idx: number) => {
            const name = sanitizeText(item.name, 80);
            const fallbackInitials = name
              .split(/\s+/)
              .map((p) => p[0] || '')
              .join('')
              .toUpperCase()
              .slice(0, 2) || 'CL';
            return {
              id: sanitizeText(item.id, 60) || crypto.randomUUID(),
              name,
              role: sanitizeText(item.role, 80),
              company: sanitizeText(item.company, 100),
              avatarUrl: isSafeUrl(item.avatarUrl || '', true)
                ? sanitizeText(item.avatarUrl, 500)
                : '',
              initials: sanitizeText(item.initials, 4) || fallbackInitials,
              accentClass:
                sanitizeText(item.accentClass, 120) ||
                'from-blue-600/35 to-indigo-900/40 text-blue-200',
              rating: Math.max(1, Math.min(5, Number(item.rating ?? 5) || 5)),
              quote: sanitizeText(item.quote, 600),
              order: idx,
              visible: item.visible !== false,
            };
          });
        return db.testimonials;
      });
      res.json({ success: true, data: updated });
    }
  );

  app.put(
    '/api/admin/contact-config',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      const body = req.body as Partial<ContactConfig>;
      const updated = await updateDatabase((db) => {
        db.contact_config = {
          heading: sanitizeText(body.heading ?? db.contact_config.heading, 140),
          description: sanitizeText(
            body.description ?? db.contact_config.description,
            400
          ),
          email: sanitizeText(body.email ?? db.contact_config.email, 160),
          location: sanitizeText(body.location ?? db.contact_config.location, 100),
          availabilityStatus: sanitizeText(
            body.availabilityStatus ?? db.contact_config.availabilityStatus,
            100
          ),
          projectTypes: Array.isArray(body.projectTypes)
            ? sanitizeStringArray(body.projectTypes, 16, 80)
            : db.contact_config.projectTypes,
          budgetRanges: Array.isArray(body.budgetRanges)
            ? sanitizeStringArray(body.budgetRanges, 12, 80)
            : db.contact_config.budgetRanges,
          formLabels: {
            fullName: sanitizeText(
              body.formLabels?.fullName ?? db.contact_config.formLabels.fullName,
              60
            ),
            email: sanitizeText(
              body.formLabels?.email ?? db.contact_config.formLabels.email,
              60
            ),
            projectType: sanitizeText(
              body.formLabels?.projectType ??
                db.contact_config.formLabels.projectType,
              60
            ),
            budgetRange: sanitizeText(
              body.formLabels?.budgetRange ??
                db.contact_config.formLabels.budgetRange,
              60
            ),
            message: sanitizeText(
              body.formLabels?.message ?? db.contact_config.formLabels.message,
              60
            ),
            submitButton: sanitizeText(
              body.formLabels?.submitButton ??
                db.contact_config.formLabels.submitButton,
              60
            ),
          },
        };
        return db.contact_config;
      });
      res.json({ success: true, data: updated });
    }
  );

  app.put(
    '/api/admin/social-links',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      const items = req.body?.items;
      if (!Array.isArray(items)) {
        res.status(400).json({ error: 'Social links must be an array.' });
        return;
      }
      const hasBadUrl = items.some(
        (item: Partial<SocialLinkItem>) => !isSafeUrl(item.href || '', true)
      );
      if (hasBadUrl) {
        res.status(400).json({ error: 'One or more social URLs are invalid.' });
        return;
      }

      const updated = await updateDatabase((db) => {
        db.social_links = items
          .slice(0, 12)
          .map((item: Partial<SocialLinkItem>, idx: number) => ({
            id: sanitizeText(item.id, 60) || crypto.randomUUID(),
            platform: (sanitizeText(item.platform, 24) || 'website') as SocialLinkItem['platform'],
            label: sanitizeText(item.label, 50),
            handle: sanitizeText(item.handle, 80),
            href: sanitizeText(item.href, 300),
            order: idx,
            visible: item.visible !== false,
          }));
        return db.social_links;
      });
      res.json({ success: true, data: updated });
    }
  );

  app.put(
    '/api/admin/settings',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      const body = req.body as Partial<SiteSettings>;
      if (
        !validateSafeLinks([
          body.logoImageUrl,
          body.faviconUrl,
          body.ogImageUrl,
        ])
      ) {
        res.status(400).json({ error: 'One or more image URLs are invalid.' });
        return;
      }

      const accent = sanitizeText(body.accentColor, 16);
      const validHexAccent = /^#[0-9a-fA-F]{6}$/.test(accent)
        ? accent
        : undefined;

      const updated = await updateDatabase((db) => {
        db.site_settings = {
          ...db.site_settings,
          siteName: sanitizeText(body.siteName ?? db.site_settings.siteName, 60),
          logoText: sanitizeText(body.logoText ?? db.site_settings.logoText, 40),
          logoImageUrl: sanitizeText(
            body.logoImageUrl ?? db.site_settings.logoImageUrl,
            500
          ),
          faviconUrl: sanitizeText(
            body.faviconUrl ?? db.site_settings.faviconUrl,
            500
          ),
          accentColor: validHexAccent ?? db.site_settings.accentColor,
          footerIntro: sanitizeText(
            body.footerIntro ?? db.site_settings.footerIntro,
            300
          ),
          footerCopyright: sanitizeText(
            body.footerCopyright ?? db.site_settings.footerCopyright,
            160
          ),
          navLinks: Array.isArray(body.navLinks)
            ? body.navLinks.slice(0, 10).map((link) => ({
                id: sanitizeText(link.id, 60) || crypto.randomUUID(),
                label: sanitizeText(link.label, 32),
                href: isSafeUrl(link.href || '', false)
                  ? sanitizeText(link.href, 200)
                  : '#home',
                visible: link.visible !== false,
              }))
            : db.site_settings.navLinks,
          sectionVisibility: body.sectionVisibility
            ? {
                hero: body.sectionVisibility.hero !== false,
                stats: body.sectionVisibility.stats !== false,
                marquee: body.sectionVisibility.marquee !== false,
                about: body.sectionVisibility.about !== false,
                services: body.sectionVisibility.services !== false,
                projects: body.sectionVisibility.projects !== false,
                skills: body.sectionVisibility.skills !== false,
                process: body.sectionVisibility.process !== false,
                testimonials: body.sectionVisibility.testimonials !== false,
                contact: body.sectionVisibility.contact !== false,
              }
            : db.site_settings.sectionVisibility,
          maintenanceMode: Boolean(
            body.maintenanceMode ?? db.site_settings.maintenanceMode
          ),
          maintenanceMessage: sanitizeText(
            body.maintenanceMessage ?? db.site_settings.maintenanceMessage,
            400
          ),
          seoTitle: sanitizeText(body.seoTitle ?? db.site_settings.seoTitle, 140),
          seoDescription: sanitizeText(
            body.seoDescription ?? db.site_settings.seoDescription,
            300
          ),
          seoKeywords: sanitizeText(
            body.seoKeywords ?? db.site_settings.seoKeywords,
            300
          ),
          ogImageUrl: sanitizeText(
            body.ogImageUrl ?? db.site_settings.ogImageUrl,
            500
          ),
        };
        return db.site_settings;
      });

      res.json({ success: true, data: updated });
    }
  );

  // Contact Messages Inbox
  app.patch(
    '/api/admin/messages/:id',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      const id = String(req.params.id || '');
      const read = Boolean(req.body?.read);
      const updated = await updateDatabase((db) => {
        const msg = db.contact_messages.find((m) => m.id === id);
        if (!msg) return null;
        msg.read = read;
        return msg;
      });
      if (!updated) {
        res.status(404).json({ error: 'Message not found.' });
        return;
      }
      res.json({ success: true, data: updated });
    }
  );

  app.delete(
    '/api/admin/messages/:id',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      const id = String(req.params.id || '');
      const removed = await updateDatabase((db) => {
        const prev = db.contact_messages.length;
        db.contact_messages = db.contact_messages.filter((m) => m.id !== id);
        return db.contact_messages.length < prev;
      });
      if (!removed) {
        res.status(404).json({ error: 'Message not found.' });
        return;
      }
      res.json({ success: true });
    }
  );

  // Media Uploads
  app.get(
    '/api/admin/media',
    requireAdmin,
    (_req: AuthenticatedRequest, res: Response) => {
      const db = readDatabase();
      res.json({
        items: [...db.media_files].sort((a, b) =>
          b.uploadedAt.localeCompare(a.uploadedAt)
        ),
      });
    }
  );

  app.post(
    '/api/admin/media',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      const dataBase64 =
        typeof req.body?.dataBase64 === 'string' ? req.body.dataBase64 : '';
      const originalName =
        typeof req.body?.originalName === 'string' ? req.body.originalName : 'upload.png';
      const mimeType =
        typeof req.body?.mimeType === 'string' ? req.body.mimeType : '';

      if (!dataBase64 || !mimeType) {
        res.status(400).json({ error: 'Image data and MIME type are required.' });
        return;
      }

      try {
        const saved = await saveUploadedImage({
          dataBase64,
          originalName,
          mimeType,
        });
        res.status(201).json({ success: true, data: saved });
      } catch (err) {
        res.status(400).json({
          error:
            err instanceof Error ? err.message : 'Unable to save uploaded image.',
        });
      }
    }
  );

  app.delete(
    '/api/admin/media/:filename',
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      const filename = String(req.params.filename || '');
      const ok = await deleteUploadedImage(filename);
      if (!ok) {
        res.status(400).json({ error: 'Invalid filename.' });
        return;
      }
      res.json({ success: true });
    }
  );

  // API 404 safety net
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // ---------------------------------------------------------------------------
  // API-ONLY SERVER (frontend is deployed separately on Vercel)
  // ---------------------------------------------------------------------------
  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'Not found.' });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DEVPORTFOLIO server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start DEVPORTFOLIO server:', err);
  process.exit(1);
});

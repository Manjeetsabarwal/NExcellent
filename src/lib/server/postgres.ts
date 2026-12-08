import { neon } from "@neondatabase/serverless";
import { Redis } from "@upstash/redis/cloudflare";
import { compare } from "bcryptjs";

type QueryRow = Record<string, unknown>;
type Session = { userId: string };
export type AppRole = "student" | "mentor" | "admin";
export type AppUser = { id: string; email: string; fullName: string; role: AppRole; isDemo?: boolean };
type LocalDemoAccount = { user: AppUser; password?: string; passwordHash?: string };

const ACCESS_COOKIE = "ncpl_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;
const localSessions = new Map<string, Session>();
const demoAccountsByEmail = new Map<string, LocalDemoAccount>();
const demoAccountsById = new Map<string, LocalDemoAccount>();

function addDemoAccount(user: AppUser, account: Omit<LocalDemoAccount, "user">) {
  const entry = { user, ...account };
  demoAccountsByEmail.set(user.email, entry);
  demoAccountsById.set(user.id, entry);
}

if (import.meta.env.DEV) {
  addDemoAccount({ id: "00000000-0000-4000-8000-000000000001", email: "admin@ncpl.demo", fullName: "NCPL Demo Admin", role: "admin" }, { password: "NCPLAdmin2026!" });
  addDemoAccount({ id: "00000000-0000-4000-8000-000000000002", email: "student@ncpl.demo", fullName: "Aarav Sharma", role: "student" }, { password: "NCPLStudent2026!" });
  addDemoAccount({ id: "00000000-0000-4000-8000-000000000003", email: "instructor@ncpl.demo", fullName: "Priya Kapoor", role: "mentor" }, { password: "NCPLInstructor2026!" });
}

let neonClient: ReturnType<typeof neon> | undefined;
let redisClient: Redis | undefined;

function sqlClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("PostgreSQL is not configured.");
  neonClient ??= neon(connectionString);
  return neonClient;
}

export async function dbQuery<T extends QueryRow = QueryRow>(statement: string, params: unknown[] = []) {
  return await sqlClient().query(statement, params) as T[];
}

function getRedis() {
  const url = process.env.REDIS_REST_URL;
  const token = process.env.REDIS_REST_TOKEN;
  if (!url || !token) {
    if (import.meta.env.DEV) return undefined;
    throw new Error("Redis is not configured.");
  }
  redisClient ??= new Redis({ url, token });
  return redisClient;
}

function redisSessionKey(id: string) { return `ncpl:session:${id}`; }

export function json(data: unknown, status = 200, headers: HeadersInit = {}) {
  return Response.json(data, { status, headers });
}

function externalProtocol(request: Request) {
  const forwardedProtocol = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  if (forwardedProtocol === "https" || forwardedProtocol === "http") return `${forwardedProtocol}:`;
  return new URL(request.url).protocol;
}

function externalOrigin(request: Request) {
  // Harbor terminates HTTPS at Nginx and proxies HTTP to the private app container.
  // Its Host and X-Forwarded-Proto headers describe the browser-facing request.
  const host = request.headers.get("host") || new URL(request.url).host;
  return new URL(`${externalProtocol(request)}//${host}`).origin;
}

export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const parsedOrigin = new URL(origin);
    return (parsedOrigin.protocol === "https:" || parsedOrigin.protocol === "http:") && parsedOrigin.origin === externalOrigin(request);
  }
  catch { return false; }
}

export function readCookie(request: Request, name: string) {
  const found = (request.headers.get("cookie") ?? "").split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  if (!found) return undefined;
  try { return decodeURIComponent(found.slice(name.length + 1)); }
  catch { return undefined; }
}

function cookie(value: string, request: Request, maxAge = SESSION_TTL_SECONDS) {
  const secure = externalProtocol(request) === "https:" ? "; Secure" : "";
  return `${ACCESS_COOKIE}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

export function clearAuthCookies(request: Request) {
  const secure = externalProtocol(request) === "https:" ? "; Secure" : "";
  return [`${ACCESS_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`];
}

export async function createSession(userId: string, request: Request) {
  const sessionId = crypto.randomUUID();
  const redis = getRedis();
  if (redis) await redis.set(redisSessionKey(sessionId), { userId }, { ex: SESSION_TTL_SECONDS });
  else localSessions.set(sessionId, { userId });
  return cookie(sessionId, request);
}

export function isLocalDemoUser(user: AppUser | null | undefined) {
  return Boolean(import.meta.env.DEV && user && demoAccountsById.has(user.id));
}

export async function authenticateLocalDemo(email: string, password: string) {
  if (!import.meta.env.DEV) return null;
  const account = demoAccountsByEmail.get(email.trim().toLowerCase());
  if (!account) return null;
  const accepted = account.password ? password === account.password : account.passwordHash ? await compare(password, account.passwordHash) : false;
  return accepted ? account.user : null;
}

export async function createLocalDemoUser(fullName: string, email: string, passwordHash: string) {
  if (!import.meta.env.DEV || process.env.DATABASE_URL) return null;
  const normalizedEmail = email.trim().toLowerCase();
  if (demoAccountsByEmail.has(normalizedEmail)) return null;
  const user: AppUser = { id: crypto.randomUUID(), email: normalizedEmail, fullName: fullName.trim(), role: "student" };
  addDemoAccount(user, { passwordHash });
  return user;
}

export async function revokeSession(request: Request) {
  const id = readCookie(request, ACCESS_COOKIE);
  if (!id) return;
  const redis = getRedis();
  if (redis) await redis.del(redisSessionKey(id));
  localSessions.delete(id);
}

async function readSession(id: string): Promise<Session | null> {
  const redis = getRedis();
  if (redis) return await redis.get<Session>(redisSessionKey(id));
  return localSessions.get(id) ?? null;
}

export async function getCurrentUser(request: Request): Promise<AppUser | null> {
  const sessionId = readCookie(request, ACCESS_COOKIE);
  if (!sessionId) return null;
  const session = await readSession(sessionId);
  if (!session?.userId) return null;
  if (import.meta.env.DEV) {
    const demo = demoAccountsById.get(session.userId)?.user;
    if (demo) return { ...demo, isDemo: true };
  }
  const rows = await dbQuery<{ id: string; email: string; full_name: string; role: AppRole }>(
    "select u.id, u.email, p.full_name, p.role from auth_users u join profiles p on p.id = u.id where u.id = $1 limit 1",
    [session.userId],
  );
  const user = rows[0];
  if (!user || !["student", "mentor", "admin"].includes(user.role)) return null;
  if (getRedis()) await getRedis()!.expire(redisSessionKey(sessionId), SESSION_TTL_SECONDS);
  return { id: user.id, email: user.email, fullName: user.full_name, role: user.role };
}

export async function requireUser(request: Request, roles?: AppRole[]) {
  let user: AppUser | null;
  try { user = await getCurrentUser(request); }
  catch { return { user: null, response: json({ error: "Authentication service is unavailable." }, 503) }; }
  if (!user) return { user: null, response: json({ error: "Sign in to continue." }, 401) };
  if (roles && !roles.includes(user.role)) return { user: null, response: json({ error: "You do not have access to this action." }, 403) };
  return { user, response: null };
}

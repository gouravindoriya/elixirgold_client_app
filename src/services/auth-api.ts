import { siteConfig } from '@/config/site-config';

export type AuthUser = {
  email: string;
  name: string;
  role: string;
  storeName?: string;
  contactNumber?: string;
  storeAddress?: string;
};

export type AuthSession = {
  token: string | null;
  user: AuthUser;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = LoginInput & {
  name: string;
  storeName: string;
  contactNumber: string;
  storeAddress: string;
};

type ApiEnvelope = {
  message?: string;
  user?: unknown;
  token?: string;
};

function toText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizeUser(value: unknown): AuthUser | null {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const record = value as Record<string, unknown>;
  const email = toText(record.email);
  const name = toText(record.name);

  if (!email) {
    return null;
  }

  return {
    email: email.toLowerCase(),
    name,
    role: toText(record.role) || 'customer',
    storeName: toText(record.storeName || record.store_name) || undefined,
    contactNumber: toText(record.contactNumber || record.contact_number) || undefined,
    storeAddress: toText(record.storeAddress || record.store_address) || undefined,
  };
}

function extractPayload(data: unknown): ApiEnvelope | Record<string, unknown> {
  if (!data || typeof data !== 'object') {
    return {};
  }

  return data as ApiEnvelope | Record<string, unknown>;
}

function extractUser(payload: ApiEnvelope | Record<string, unknown>): AuthUser | null {
  const direct = normalizeUser((payload as ApiEnvelope).user ?? payload);
  if (direct) {
    return direct;
  }

  return null;
}

function extractToken(payload: ApiEnvelope | Record<string, unknown>): string {
  const token = toText((payload as ApiEnvelope).token);

  if (token) {
    return token;
  }

  return '';
}

async function readResponse(response: Response): Promise<ApiEnvelope | Record<string, unknown>> {
  const text = await response.text();

  if (!text) {
    return {};
  }

  try {
    return extractPayload(JSON.parse(text) as unknown);
  } catch {
    return { message: text };
  }
}

async function requestAuthJson(url: string, body: Record<string, unknown>, token?: string) {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
    credentials: 'include',
  });

  const payload = await readResponse(response);

  if (!response.ok) {
    const message = toText((payload as ApiEnvelope).message) || `Request failed (${response.status})`;
    throw new Error(message);
  }

  return payload;
}

export async function loginUser(input: LoginInput): Promise<AuthSession> {
  const payload = await requestAuthJson(siteConfig.auth.loginUrl, {
    email: input.email.trim().toLowerCase(),
    password: input.password,
  });

  const user = extractUser(payload);
  const token = extractToken(payload);

  if (!user) {
    throw new Error('Login succeeded, but the server did not return a user profile.');
  }

  return {
    user,
    token: token || null,
  };
}

export async function registerUser(input: RegisterInput): Promise<void> {
  await requestAuthJson(siteConfig.auth.registerUrl, {
    email: input.email.trim().toLowerCase(),
    password: input.password,
    name: input.name.trim(),
    storeName: input.storeName.trim(),
    contactNumber: input.contactNumber.trim(),
    storeAddress: input.storeAddress.trim(),
  });
}

export function normalizeAuthSession(value: unknown): AuthSession | null {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const record = value as Record<string, unknown>;
  const user = extractUser(record);
  if (!user) {
    return null;
  }

  const token = extractToken(record);

  return {
    user,
    token: token || null,
  };
}
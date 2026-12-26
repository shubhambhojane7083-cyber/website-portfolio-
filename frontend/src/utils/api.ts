import type {
  AuthStatusResponse,
  ContactMessage,
  MediaFile,
  PortfolioAdminData,
  PortfolioPublicData,
  ProjectItem,
} from '../../../shared/portfolioTypes';

// API base URL: empty in local dev (Vite proxies /api → backend),
// set to the Render backend URL in production via VITE_API_BASE_URL.
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

// Keep Bearer token strictly in JS memory — never localStorage or sessionStorage
let memoryAuthToken: string | null = null;

export function setMemoryAuthToken(token: string | null): void {
  memoryAuthToken = token;
}

export function getMemoryAuthToken(): string | null {
  return memoryAuthToken;
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set('X-Requested-With', 'DEVPORTFOLIO-Admin');
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (memoryAuthToken) {
    headers.set('Authorization', `Bearer ${memoryAuthToken}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const errMsg =
      data && typeof data === 'object' && 'error' in data
        ? String((data as { error: unknown }).error)
        : `Request failed (${response.status})`;
    const error = new Error(errMsg) as Error & { status?: number };
    error.status = response.status;
    throw error;
  }

  return data as T;
}

export const portfolioApi = {
  getPublic(): Promise<PortfolioPublicData> {
    return apiRequest<PortfolioPublicData>('/api/portfolio');
  },

  submitContact(payload: {
    fullName: string;
    email: string;
    projectType: string;
    budgetRange: string;
    message: string;
  }): Promise<{ success: boolean; id: string; createdAt: string; message: string }> {
    return apiRequest('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getAuthStatus(): Promise<AuthStatusResponse> {
    return apiRequest<AuthStatusResponse>('/api/admin/auth/status');
  },

  login(payload: {
    email: string;
    password: string;
    rememberMe: boolean;
  }): Promise<{
    authenticated: boolean;
    token: string;
    user: { email: string; name: string };
  }> {
    return apiRequest('/api/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  logout(): Promise<{ success: boolean }> {
    return apiRequest('/api/admin/auth/logout', { method: 'POST' });
  },

  forgotPassword(email: string): Promise<{
    success: boolean;
    emailServiceConfigured: boolean;
    message: string;
  }> {
    return apiRequest('/api/admin/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  changePassword(payload: {
    currentPassword: string;
    newPassword: string;
  }): Promise<{ success: boolean; message: string }> {
    return apiRequest('/api/admin/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getAdminOverview(): Promise<PortfolioAdminData> {
    return apiRequest<PortfolioAdminData>('/api/admin/overview');
  },

  saveSection<T>(endpoint: string, payload: unknown): Promise<{ success: boolean; data: T }> {
    return apiRequest<{ success: boolean; data: T }>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  createProject(project: Partial<ProjectItem>): Promise<{ success: boolean; data: ProjectItem }> {
    return apiRequest('/api/admin/projects', {
      method: 'POST',
      body: JSON.stringify(project),
    });
  },

  updateProject(
    id: string,
    project: Partial<ProjectItem>
  ): Promise<{ success: boolean; data: ProjectItem }> {
    return apiRequest(`/api/admin/projects/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(project),
    });
  },

  deleteProject(id: string): Promise<{ success: boolean }> {
    return apiRequest(`/api/admin/projects/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  reorderProjects(orderedIds: string[]): Promise<{ success: boolean }> {
    return apiRequest('/api/admin/projects-order', {
      method: 'PUT',
      body: JSON.stringify({ orderedIds }),
    });
  },

  setMessageRead(
    id: string,
    read: boolean
  ): Promise<{ success: boolean; data: ContactMessage }> {
    return apiRequest(`/api/admin/messages/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ read }),
    });
  },

  deleteMessage(id: string): Promise<{ success: boolean }> {
    return apiRequest(`/api/admin/messages/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  uploadMedia(payload: {
    dataBase64: string;
    originalName: string;
    mimeType: string;
  }): Promise<{ success: boolean; data: MediaFile }> {
    return apiRequest('/api/admin/media', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  deleteMedia(filename: string): Promise<{ success: boolean }> {
    return apiRequest(`/api/admin/media/${encodeURIComponent(filename)}`, {
      method: 'DELETE',
    });
  },
};

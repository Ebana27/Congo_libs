import {
  deleteCall,
  cacheUser,
  clearSession,
  downloadDocument,
  getCall,
  loadToken,
  patchCall,
  persistTokenFrom,
  postCall,
  putCall,
} from './congolibsAPI';

const apiSegment = (value) => encodeURIComponent(String(value));
const apiOrigin = (process.env.EXPO_PUBLIC_API_URL || 'https://ledevfreelance.pythonanywhere.com/api/v1')
  .replace(/\/api\/v1\/?$/i, '')
  .replace(/\/$/, '');
const mobileBase = `${apiOrigin}/api/mobile`;

export const registerWithEmail = async (details) =>
  postCall('/users/auth/registration/', details);

export const registerMobile = async (details) =>
  persistTokenFrom(await postCall('/users/auth/register-mobile/', details));

export const loginWithPassword = async (credentials) =>
  persistTokenFrom(await postCall('/users/auth/login/', credentials));

export const loginWithGoogle = async (credentials) =>
  persistTokenFrom(await postCall('/users/auth/google/', credentials));

export const verifyEmail = async (key) =>
  postCall('/users/auth/registration/verify-email/', { key });

export const resendVerificationEmail = async (email) =>
  postCall('/users/auth/registration/resend-email/', { email });

export const confirmPasswordReset = async ({ uid, token, new_password1, new_password2 }) =>
  postCall('/users/auth/password/reset/confirm/', { uid, token, new_password1, new_password2 });

export const updateCurrentUser = async (details) => {
  const user = await patchCall('/users/auth/user/', details);
  if (user) await cacheUser(user);
  return user;
};

export const replaceCurrentUser = async (details) => {
  const user = await putCall('/users/auth/user/', details);
  if (user) await cacheUser(user);
  return user;
};

export const getUserCsrf = async () => getCall('/users/csrf/');
export const getUserSession = async () => getCall('/users/session/');
export const loginLegacy = async (body) => persistTokenFrom(await postCall('/users/login/', body));
export const loginMobileAlias = async (body) => persistTokenFrom(await postCall('/users/login-mobile/', body));
export const logoutStandard = async () => { const result = await postCall('/users/logout/'); await clearSession(); return result; };
export const logoutMobileAlias = async () => { const result = await postCall('/users/logout-mobile/'); await clearSession(); return result; };
export const registerMobileAlias = async (body) => persistTokenFrom(await postCall('/users/register-mobile/', body));

export const getDocumentMeta = async (id) =>
  getCall(`/documents/${apiSegment(id)}/meta/`);

export const getDocumentPage = async (id, page) =>
  getCall(`/documents/${apiSegment(id)}/pages/${apiSegment(page)}/`);

export const getDownloadHistory = async () => {
  const result = await getCall('/documents/telechargements/');
  return Array.isArray(result) ? result : result?.results ?? [];
};

export const listDocumentsByType = async (type) => {
  const routes = { bac: 'bac', concours: 'concours', livre: 'livres', livres: 'livres' };
  const route = routes[String(type || '').toLowerCase()];
  if (!route) throw new Error('Type de document inconnu.');
  const result = await getCall(`/documents/${route}/`);
  return Array.isArray(result) ? result : result?.results ?? [];
};

export const createPublicDocument = async (body) => postCall('/documents/', body);
export const updatePublicDocument = async (id, body) => putCall(`/documents/${apiSegment(id)}/`, body);
export const patchPublicDocument = async (id, body) => patchCall(`/documents/${apiSegment(id)}/`, body);
export const deletePublicDocument = async (id) => deleteCall(`/documents/${apiSegment(id)}/`);

const CATEGORY_ROUTES = new Set(['bac', 'concours', 'livres']);
const categoryPath = (type, documentId) => {
  const category = String(type || '').toLowerCase();
  if (!CATEGORY_ROUTES.has(category)) throw new Error('Catégorie de document inconnue.');
  return `/documents/${category}/${documentId == null ? '' : `${apiSegment(documentId)}/`}`;
};

export const listCategoryDocuments = async (type) => {
  const result = await getCall(categoryPath(type));
  return Array.isArray(result) ? result : result?.results ?? [];
};
export const getCategoryDocument = async (type, documentId) => getCall(categoryPath(type, documentId));
export const createCategoryDocument = async (type, body) => postCall(categoryPath(type), body);
export const replaceCategoryDocument = async (type, documentId, body) => putCall(categoryPath(type, documentId), body);
export const patchCategoryDocument = async (type, documentId, body) => patchCall(categoryPath(type, documentId), body);
export const deleteCategoryDocument = async (type, documentId) => deleteCall(categoryPath(type, documentId));

export const listAdminDocuments = async (params) => getCall('/documents/admin/documents/', params);
export const createAdminDocument = async (body) => postCall('/documents/admin/documents/', body);
export const getAdminDocument = async (id) => getCall(`/documents/admin/documents/${apiSegment(id)}/`);
export const replaceAdminDocument = async (id, body) => putCall(`/documents/admin/documents/${apiSegment(id)}/`, body);
export const patchAdminDocument = async (id, body) => patchCall(`/documents/admin/documents/${apiSegment(id)}/`, body);
export const deleteAdminDocument = async (id) => deleteCall(`/documents/admin/documents/${apiSegment(id)}/`);

export const getAdminCsrf = async () => getCall('/admin/auth/csrf/');
export const adminLogin = async (body) => postCall('/admin/auth/login/', body);
export const adminLogout = async () => postCall('/admin/auth/logout/');
export const getAdminMe = async () => getCall('/admin/auth/me/');
export const getAdminDashboard = async (params) => getCall('/admin/dashboard/', params);
export const getAdminUsers = async (params) => getCall('/admin/users/', params);

const mobileRequest = async (method, path, body) => {
  const token = await loadToken();
  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = `Token ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  let response;
  try {
    response = await fetch(`${mobileBase}${path}`, {
      method,
      headers,
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch {
    throw new Error('Impossible de joindre le service mobile. Vérifiez votre connexion.');
  }
  const contentType = response.headers.get('content-type') || '';
  const text = await response.text();
  let payload = text;
  if (text && contentType.includes('application/json')) {
    try { payload = JSON.parse(text); } catch {}
  }
  if (!response.ok) {
    const detail = typeof payload === 'string'
      ? payload
      : payload?.detail || (payload && typeof payload === 'object'
        ? Object.entries(payload).map(([field, value]) => `${field}: ${Array.isArray(value) ? value.join(' ') : String(value)}`).join(' ')
        : '') || `Erreur HTTP ${response.status}`;
    throw new Error(String(detail));
  }
  return payload;
};

export const registerMobileDevice = async (body) => mobileRequest('POST', '/devices/register/', body);
export const createDocumentLicense = async (documentId, body) =>
  mobileRequest('POST', `/documents/${apiSegment(documentId)}/license/`, body);
export const downloadDocumentWithLicense = async (documentId, name) => {
  try {
    return await downloadDocument(documentId, name);
  } catch (error) {
    if (error?.code !== 'LICENSE_REQUIRED') throw error;
    await createDocumentLicense(documentId);
    return downloadDocument(documentId, name);
  }
};
export const reportDocumentScreenCapture = async (documentId, body) =>
  mobileRequest('POST', `/documents/${apiSegment(documentId)}/screen-capture/`, body);
export const renewDocumentLicense = async (licenseId, body) =>
  mobileRequest('POST', `/licenses/${apiSegment(licenseId)}/renew/`, body);

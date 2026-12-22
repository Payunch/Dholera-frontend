import axios from "axios";
import { getCookie } from "@/utils/cookies";

const trimTrailingSlash = (value) => value.replace(/\/+$/, "");

const resolveApiBaseUrl = () => {
 const envValue =
 process.env.NEXT_PUBLIC_API_BASE_URL ||
 process.env.NEXT_PUBLIC_API_URL;

 if (envValue && envValue.startsWith('http')) {
 return trimTrailingSlash(envValue);
 }

 // Fallback to production default
  if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    return "http://localhost:3001/api";
  }
  return "https://api.dholeraplatform.com/api";
};

export const API_BASE_URL = resolveApiBaseUrl();
export const SITE_BASE_URL = API_BASE_URL.replace(/\/api$/, "");

export const USER_TOKEN_STORAGE_KEY = "dholera_user_token";

export function getStoredUserToken() {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(USER_TOKEN_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

export function setStoredUserToken(token) {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      window.localStorage.setItem(USER_TOKEN_STORAGE_KEY, token);
      window.dispatchEvent(new Event("dholera-user-auth-changed"));
    } else {
      window.localStorage.removeItem(USER_TOKEN_STORAGE_KEY);
      window.dispatchEvent(new Event("dholera-user-auth-changed"));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export const apiClient = axios.create({
 baseURL: API_BASE_URL,
 withCredentials: true,
 timeout: 8000,
 headers: {
  "Content-Type": "application/json",
 },
});

function setHeader(headers, name, value) {
  if (!headers) return;
  if (typeof headers.set === "function") {
    headers.set(name, value);
  } else {
    headers[name] = value;
  }
}

function getHeader(headers, name) {
  if (!headers) return undefined;
  if (typeof headers.get === "function") {
    return headers.get(name);
  }
  return headers[name];
}

// ROADMAP PHASE 6 APP CHECK SHIELD
apiClient.interceptors.request.use(async (config) => {
  // If data is FormData, ensure Content-Type is multipart/form-data so Axios attaches boundary properly
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    setHeader(config.headers, 'Content-Type', 'multipart/form-data');
  }

  // 1. Attach isolated User JWT vs Lead Token without cross-role collision
  if (typeof window !== "undefined") {
    const requestUrl = config.url || "";
    const isAdminRoute = window.location.pathname.startsWith('/admin');
    const isApiAdminRequest = requestUrl.includes('/admin/') || requestUrl.includes('/auth/') || isAdminRoute;
    const isUserAuthEndpoint = requestUrl.includes('/user-auth/');
    const isPreferencesEndpoint = requestUrl.includes('/preferences/');
    const hasAuth = Boolean(getHeader(config.headers, 'Authorization'));

    if (!isApiAdminRequest && !hasAuth) {
      const userToken = getStoredUserToken();
      if (isUserAuthEndpoint) {
        // Never leak lead_token into /user-auth/* endpoints
        if (userToken) {
          setHeader(config.headers, 'Authorization', userToken.startsWith('Bearer ') ? userToken : `Bearer ${userToken}`);
        }
      } else if (isPreferencesEndpoint && userToken) {
        setHeader(config.headers, 'Authorization', userToken.startsWith('Bearer ') ? userToken : `Bearer ${userToken}`);
      } else {
        const leadToken = getCookie('lead_token');
        if (leadToken) {
          const finalToken = leadToken.startsWith('Bearer') ? leadToken : `Bearer ${leadToken}`;
          setHeader(config.headers, 'Authorization', finalToken);
        }
      }
    }
  }

  // 2. Attach App Check token in the browser environment
  if (typeof window !== "undefined") {
    if ((window)._appCheckInitialized) {
      try {
        const appCheckModule = await import("firebase/app-check");
        const getAppCheck = appCheckModule.getAppCheck || appCheckModule.default?.getAppCheck;
        const getToken = appCheckModule.getToken || appCheckModule.default?.getToken;

        if (typeof getAppCheck === "function" && typeof getToken === "function") {
          const appCheck = getAppCheck();
          
          // Wrap getToken in a timeout promise to prevent hanging in headless browsers / testing
          const tokenPromise = getToken(appCheck, false);
          const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error("App Check timeout")), 1500)
          );
          
          const tokenResult = await Promise.race([tokenPromise, timeoutPromise]);
          if (tokenResult?.token) {
            setHeader(config.headers, 'X-Firebase-AppCheck', tokenResult.token);
          }
        } else {
          console.warn('[App Check] getAppCheck or getToken function resolved as undefined from import.');
        }
      } catch (e) {
        // App check might fail if blocked by ad-blocker, timed out, or during hydration
        console.warn('[App Check] Failed to get token or timed out:', e.message);
      }
    }
  }
 return config;
});

// Interceptor for handling errors (strictly redirect ONLY admin operations to /admin/login)
apiClient.interceptors.response.use(
 (response) => response,
 (error) => {
 if (typeof window !== "undefined") {
 const pathname = window.location.pathname;
 const requestUrl = error.config?.url || "";
 
 // Determine if this is an administrative request (never redirect /user-auth/* or public pages)
 const isAdminTask = pathname.startsWith('/admin') || 
 requestUrl.includes('/admin/') || 
 requestUrl.includes('/auth/login');

 if (isAdminTask && (error.response?.status === 401 || error.response?.status === 403)) {
 const isLoginPage = pathname === "/admin/login";
 if (!isLoginPage) {
 setTimeout(() => {
 window.location.href = "/admin/login";
 }, 300);
 }
 }
 }
 return Promise.reject(error);
 }
);

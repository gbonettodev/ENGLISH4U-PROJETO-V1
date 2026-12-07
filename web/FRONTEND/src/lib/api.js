const configuredApiBase = import.meta.env.VITE_API_BASE_URL?.trim();
const fallbackApiBase = import.meta.env.DEV ? 'http://localhost:3000' : '';

export const API_BASE_URL = (configuredApiBase || fallbackApiBase).replace(/\/$/, '');

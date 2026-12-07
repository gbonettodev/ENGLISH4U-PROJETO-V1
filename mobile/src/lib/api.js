export const API_BASE_URL = (process.env.EXPO_PUBLIC_API_BASE_URL ?? '').trim().replace(/\/$/, '');
export const isApiConfigured = Boolean(API_BASE_URL);
export class ApiError extends Error {
    status;
    constructor(message, status) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }
}
export async function apiRequest(path, options = {}) {
    if (!API_BASE_URL) {
        throw new ApiError('Configure EXPO_PUBLIC_API_BASE_URL no arquivo .env do aplicativo.', 0);
    }
    let response;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
        response = await fetch(`${API_BASE_URL}${path}`, {
            method: options.method ?? 'GET',
            headers: {
                Accept: 'application/json',
                ...(options.body === undefined ? {} : { 'Content-Type': 'application/json' }),
                ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
            },
            ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
            signal: controller.signal,
        });
    }
    catch {
        if (controller.signal.aborted) {
            throw new ApiError('A API demorou para responder. Confira se o backend está ligado e se o celular está na mesma rede Wi-Fi.', 0);
        }
        throw new ApiError('Não foi possível conectar à API. Confira a internet e tente novamente.', 0);
    }
    finally {
        clearTimeout(timeout);
    }
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
        const message = typeof payload?.erro === 'string'
            ? payload.erro
            : typeof payload?.error === 'string'
                ? payload.error
                : `A solicitação falhou (${response.status}).`;
        throw new ApiError(message, response.status);
    }
    return payload;
}

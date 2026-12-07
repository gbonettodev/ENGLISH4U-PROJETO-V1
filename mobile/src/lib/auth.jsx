import * as SecureStore from 'expo-secure-store';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { apiRequest, ApiError, isApiConfigured } from '@/lib/api';
const TOKEN_KEY = 'english4u.session.token';
async function readSavedToken() {
    if (Platform.OS === 'web') {
        try {
            return globalThis.localStorage?.getItem(TOKEN_KEY) ?? null;
        }
        catch {
            return null;
        }
    }
    return SecureStore.getItemAsync(TOKEN_KEY);
}
async function saveToken(token) {
    if (Platform.OS === 'web') {
        try {
            globalThis.localStorage?.setItem(TOKEN_KEY, token);
        }
        catch {
            // Mantém a sessão em memória mesmo quando o navegador bloqueia storage.
        }
        return;
    }
    await SecureStore.setItemAsync(TOKEN_KEY, token);
}
async function removeSavedToken() {
    if (Platform.OS === 'web') {
        try {
            globalThis.localStorage?.removeItem(TOKEN_KEY);
        }
        catch {
            // O logout local também deve concluir em contextos sem armazenamento.
        }
        return;
    }
    await SecureStore.deleteItemAsync(TOKEN_KEY);
}
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [ready, setReady] = useState(false);
    const logoutTask = useRef(null);
    useEffect(() => {
        let active = true;
        const readinessFallback = setTimeout(() => {
            if (active)
                setReady(true);
        }, 5000);
        async function restoreSession() {
            try {
                const savedToken = await readSavedToken();
                if (!savedToken || !isApiConfigured)
                    return;
                const response = await apiRequest('/auth/me', { token: savedToken });
                if (active) {
                    setToken(savedToken);
                    setUser(response.usuario);
                }
            }
            catch (error) {
                if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
                    await removeSavedToken().catch(() => undefined);
                }
            }
            finally {
                clearTimeout(readinessFallback);
                if (active)
                    setReady(true);
            }
        }
        void restoreSession();
        return () => {
            active = false;
            clearTimeout(readinessFallback);
        };
    }, []);
    const saveSession = useCallback(async (session) => {
        logoutTask.current = null;
        await saveToken(session.token);
        setToken(session.token);
        setUser(session.usuario);
    }, []);
    const login = useCallback(async (email, senha) => {
        const session = await apiRequest('/auth/login', {
            method: 'POST',
            body: { email: email.trim(), senha },
        });
        await saveSession(session);
    }, [saveSession]);
    const register = useCallback(async (nome, email, senha) => {
        const session = await apiRequest('/auth/register', {
            method: 'POST',
            body: { nome: nome.trim(), email: email.trim(), senha },
        });
        await saveSession(session);
    }, [saveSession]);
    const logout = useCallback(() => {
        if (logoutTask.current)
            return logoutTask.current;
        const currentToken = token;
        if (!currentToken)
            return Promise.resolve();
        const task = (async () => {
            try {
                if (isApiConfigured) {
                    await apiRequest('/auth/logout', { method: 'POST', token: currentToken });
                }
            }
            catch {
                // A rede pode estar indisponível; o logout local ainda precisa concluir.
            }
            finally {
                await removeSavedToken().catch(() => undefined);
                setToken(null);
                setUser(null);
            }
        })();
        logoutTask.current = task;
        return task;
    }, [token]);
    const value = useMemo(() => ({ user, token, ready, login, register, logout }), [user, token, ready, login, register, logout]);
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context)
        throw new Error('useAuth deve ser usado dentro de AuthProvider.');
    return context;
}

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LoadingState, Page } from '@/components/ui';
import { AuthProvider, useAuth } from '@/lib/auth';
export { ErrorBoundary } from 'expo-router';
export default function RootLayout() {
    return (<AuthProvider>
      <StatusBar style="dark"/>
      <RootNavigator />
    </AuthProvider>);
}
function RootNavigator() {
    const { ready, user } = useAuth();
    const signedIn = Boolean(user);
    if (!ready) {
        return <Page><LoadingState label="Preparando sua sessão…"/></Page>;
    }
    return (<Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#F1F5F9' } }}>
      <Stack.Protected guard={!signedIn} redirectTo="/estudar">
        <Stack.Screen name="index"/>
        <Stack.Screen name="cadastro"/>
      </Stack.Protected>
      <Stack.Protected guard={signedIn} redirectTo="/">
        <Stack.Screen name="(tabs)"/>
        <Stack.Screen name="questao/[id]"/>
        <Stack.Screen name="questao/form"/>
      </Stack.Protected>
    </Stack>);
}

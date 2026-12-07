import { useState } from 'react';
import { router } from 'expo-router';
import { Keyboard, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/lib/auth';
import { ApiError, isApiConfigured } from '@/lib/api';
import { Brand, Card, Field, Notice, Page, PrimaryButton, SectionHeading, TextLink } from '@/components/ui';
import { colors } from '@/constants/theme';
export default function LoginScreen() {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    async function handleLogin() {
        Keyboard.dismiss();
        setError('');
        setLoading(true);
        try {
            await login(email, senha);
        }
        catch (cause) {
            setError(cause instanceof ApiError ? cause.message : 'Não foi possível entrar. Tente novamente.');
        }
        finally {
            setLoading(false);
        }
    }
    return (<Page contentStyle={styles.content}>
      <View style={styles.hero}>
        <Brand inverse/>
        <Text style={styles.heroTitle}>Inglês de vestibular, no seu ritmo.</Text>
        <Text style={styles.heroCopy}>Pratique com questões de inglês e revise suas respostas com as explicações.</Text>
      </View>
      <Card style={styles.loginCard}>
        <SectionHeading title="Entrar" tone="dark"/>
        {!isApiConfigured ? <Notice tone="info">Configure a URL da API em mobile/.env antes de fazer login.</Notice> : null}
        {error ? <Notice>{error}</Notice> : null}
        <Field label="E-mail" tone="dark" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" textContentType="emailAddress" placeholder="voce@email.com" returnKeyType="next"/>
        <Field label="Senha" tone="dark" value={senha} onChangeText={setSenha} secureTextEntry autoComplete="password" textContentType="password" placeholder="Sua senha" returnKeyType="done" onSubmitEditing={handleLogin}/>
        <PrimaryButton title="Entrar na conta" onPress={handleLogin} loading={loading} disabled={!isApiConfigured || !email.trim() || !senha}/>
        <View style={styles.registerRow}>
          <Text style={styles.muted}>Ainda não tem uma conta?</Text>
          <TextLink title="Criar conta" onPress={() => router.push('/cadastro')}/>
        </View>
      </Card>
      <Text style={styles.footer}>English4U • preparação para vestibulares</Text>
    </Page>);
}
const styles = StyleSheet.create({
    content: { justifyContent: 'center', paddingTop: 24, paddingBottom: 28 },
    hero: { backgroundColor: colors.navy, borderRadius: 24, padding: 22, gap: 12 },
    heroTitle: { color: '#FFFFFF', fontSize: 30, lineHeight: 36, fontWeight: '900', letterSpacing: -0.8 },
    heroCopy: { color: '#CBD5E1', fontSize: 14, lineHeight: 21 },
    loginCard: { padding: 20, gap: 14, backgroundColor: colors.navy, borderColor: colors.borderDark },
    registerRow: { alignItems: 'center', gap: 0, marginTop: 2 },
    muted: { color: '#CBD5E1', fontSize: 13 },
    footer: { color: colors.muted, textAlign: 'center', fontSize: 11, marginTop: 4 },
});

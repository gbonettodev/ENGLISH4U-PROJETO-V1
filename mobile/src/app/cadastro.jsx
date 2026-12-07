import { useState } from 'react';
import { router } from 'expo-router';
import { Keyboard, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/lib/auth';
import { ApiError } from '@/lib/api';
import { Brand, Card, Field, Notice, Page, PrimaryButton, SectionHeading, TextLink } from '@/components/ui';
import { colors } from '@/constants/theme';
export default function RegisterScreen() {
    const { register } = useAuth();
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [confirmacao, setConfirmacao] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    async function handleRegister() {
        Keyboard.dismiss();
        setError('');
        if (senha.length < 8)
            return setError('A senha precisa ter pelo menos 8 caracteres.');
        if (senha !== confirmacao)
            return setError('As senhas digitadas não são iguais.');
        setLoading(true);
        try {
            await register(nome, email, senha);
        }
        catch (cause) {
            setError(cause instanceof ApiError ? cause.message : 'Não foi possível criar a conta. Tente novamente.');
        }
        finally {
            setLoading(false);
        }
    }
    return (<Page contentStyle={styles.content}>
      <View style={styles.top}>
        <TextLink title="‹  Voltar para entrar" onPress={() => router.back()}/>
        <Brand compact/>
      </View>
      <Card style={styles.card}>
        <SectionHeading title="Crie sua conta" tone="dark"/>
        {error ? <Notice>{error}</Notice> : null}
        <Field label="Nome completo" tone="dark" value={nome} onChangeText={setNome} autoComplete="name" textContentType="name" placeholder="Como podemos chamar você?" maxLength={120}/>
        <Field label="E-mail" tone="dark" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" textContentType="emailAddress" placeholder="voce@email.com" maxLength={254}/>
        <Field label="Senha" tone="dark" value={senha} onChangeText={setSenha} secureTextEntry autoComplete="new-password" textContentType="newPassword" placeholder="Mínimo de 8 caracteres" maxLength={72}/>
        <Field label="Confirme sua senha" tone="dark" value={confirmacao} onChangeText={setConfirmacao} secureTextEntry autoComplete="new-password" textContentType="newPassword" placeholder="Digite a senha novamente" maxLength={72} onSubmitEditing={handleRegister}/>
        <PrimaryButton title="Criar conta" onPress={handleRegister} loading={loading} disabled={!nome.trim() || !email.trim() || !senha || !confirmacao}/>
        <Text style={styles.hint}>Ao continuar, sua conta será criada e você entrará no aplicativo automaticamente.</Text>
      </Card>
    </Page>);
}
const styles = StyleSheet.create({
    content: { paddingTop: 12 },
    top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    card: { padding: 20, gap: 14, backgroundColor: colors.navy, borderColor: colors.borderDark },
    hint: { color: '#CBD5E1', fontSize: 12, lineHeight: 18, textAlign: 'center' },
});

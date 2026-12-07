import { useCallback, useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { apiRequest, ApiError } from '@/lib/api';
import { Brand, Card, DifficultyBadge, LoadingState, Notice, Page, PrimaryButton, SectionHeading } from '@/components/ui';
import { colors } from '@/constants/theme';
import { displayVestibularName, isDemonstrationQuestion } from '@/lib/vestibulares';
export default function MyQuestionsScreen() {
    const { token, logout } = useAuth();
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState(null);
    const [error, setError] = useState('');
    const load = useCallback(async () => {
        if (!token)
            return;
        setLoading(true);
        setError('');
        try {
            setQuestions(await apiRequest('/api/questoes/minhas', { token }));
        }
        catch (cause) {
            if (cause instanceof ApiError && cause.status === 401) {
                await logout();
                return;
            }
            setError(cause instanceof ApiError ? cause.message : 'Não foi possível carregar suas questões.');
        }
        finally {
            setLoading(false);
        }
    }, [logout, token]);
    useFocusEffect(useCallback(() => { void load(); }, [load]));
    async function deleteQuestion(question) {
        if (!token || deletingId !== null)
            return;
        setDeletingId(question.idq);
        setError('');
        try {
            await apiRequest(`/api/questoes/id/${question.idq}`, { method: 'DELETE', token });
            setQuestions((current) => current.filter((item) => item.idq !== question.idq));
        }
        catch (cause) {
            if (cause instanceof ApiError && cause.status === 401) {
                await logout();
                return;
            }
            setError(cause instanceof ApiError ? cause.message : 'Não foi possível excluir a questão.');
        }
        finally {
            setDeletingId(null);
        }
    }
    function confirmDelete(question) {
        const message = 'Essa ação não pode ser desfeita.';
        if (Platform.OS === 'web') {
            if (window.confirm(`Excluir questão?\n\n${message}`))
                void deleteQuestion(question);
            return;
        }
        Alert.alert('Excluir questão?', message, [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Excluir', style: 'destructive', onPress: () => { void deleteQuestion(question); } },
        ]);
    }
    return (<Page>
      <View style={styles.topbar}><Brand compact inverse/></View>
      <View style={styles.heading}>
        <SectionHeading eyebrow="CONTEÚDO DA SUA CONTA" title="Minhas questões" description="Edite ou remova as questões que você publicou."/>
        <PrimaryButton title="+ Nova questão" onPress={() => router.push('/questao/form')}/>
      </View>
      {error ? <Notice>{error}</Notice> : null}
      {loading ? <LoadingState label="Carregando suas questões…"/> : null}
      {!loading && !error && questions.length === 0 ? (<Card style={styles.empty}><Text style={styles.emptyTitle}>Você ainda não publicou questões</Text><Text style={styles.emptyCopy}>Crie a primeira questão e ela ficará disponível na biblioteca para estudo.</Text></Card>) : null}
      {questions.map((question) => (<Card key={question.idq} style={styles.questionCard}>
          <Text style={styles.title} numberOfLines={3}>{question.enunciado}</Text>
          <View style={styles.metaRow}><Text style={styles.meta}>{displayVestibularName(question.vestibular)}{question.ano ? ` ${question.ano}` : ''}</Text><DifficultyBadge difficulty={question.dificuldade}/></View>
          {isDemonstrationQuestion(question) ? <Text style={styles.meta}>Questão demonstrativa · origem não confirmada</Text> : null}
          <View style={styles.actions}>
            <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/questao/form', params: { id: String(question.idq) } })} style={styles.action}><Text style={styles.edit}>Editar</Text></Pressable>
            <Pressable onPress={() => confirmDelete(question)} disabled={deletingId !== null} hitSlop={8} accessibilityRole="button" accessibilityLabel={deletingId === question.idq ? 'Excluindo questão' : 'Excluir questão'} style={({ pressed }) => [styles.action, styles.deleteAction, pressed && deletingId === null && styles.pressed, deletingId !== null && styles.actionDisabled]}>
              <Text style={styles.delete}>{deletingId === question.idq ? 'Excluindo…' : 'Excluir'}</Text>
            </Pressable>
          </View>
        </Card>))}
      {!loading && error ? <PrimaryButton title="Tentar novamente" onPress={() => load()} variant="secondary"/> : null}
    </Page>);
}
const styles = StyleSheet.create({
    topbar: { minHeight: 54, justifyContent: 'center', paddingHorizontal: 12, backgroundColor: colors.navy, borderRadius: 15 },
    heading: { gap: 14 },
    empty: { alignItems: 'center', paddingVertical: 28 },
    emptyTitle: { color: colors.ink, fontWeight: '900', fontSize: 17, textAlign: 'center' },
    emptyCopy: { color: colors.muted, lineHeight: 20, textAlign: 'center' },
    questionCard: { backgroundColor: colors.navy, borderColor: colors.borderDark },
    metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
    title: { color: '#FFFFFF', fontWeight: '800', fontSize: 16, lineHeight: 23 },
    meta: { color: '#CBD5E1', fontSize: 12 },
    actions: { flexDirection: 'row', gap: 10 },
    action: { minHeight: 44, justifyContent: 'center', paddingVertical: 10, paddingHorizontal: 14, backgroundColor: colors.blueSoft, borderRadius: 10 },
    deleteAction: { minWidth: 88, alignItems: 'center' },
    actionDisabled: { opacity: 0.55 },
    pressed: { opacity: 0.78 },
    edit: { color: colors.blue, fontWeight: '900' },
    delete: { color: colors.red, fontWeight: '900' },
});

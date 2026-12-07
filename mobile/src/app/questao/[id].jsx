import { useCallback, useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { apiRequest, ApiError } from '@/lib/api';
import { Card, DifficultyBadge, LoadingState, Notice, Page, PrimaryButton, TextLink } from '@/components/ui';
import { colors } from '@/constants/theme';
import { displayVestibularName, isDemonstrationQuestion } from '@/lib/vestibulares';
const alternatives = ['A', 'B', 'C', 'D'];
export default function QuestionDetailScreen() {
    const { id } = useLocalSearchParams();
    const { token, logout } = useAuth();
    const [question, setQuestion] = useState(null);
    const [selected, setSelected] = useState('');
    const [answer, setAnswer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [checking, setChecking] = useState(false);
    const [error, setError] = useState('');
    const load = useCallback(async () => {
        if (!id || !Number.isSafeInteger(Number(id)) || Number(id) <= 0) {
            setQuestion(null);
            setError('Não foi possível identificar esta questão. Volte para a lista e tente novamente.');
            setLoading(false);
            return;
        }
        if (!token) {
            setLoading(false);
            return;
        }
        setLoading(true);
        setError('');
        try {
            setQuestion(await apiRequest(`/api/questoes/id/${id}`, { token }));
        }
        catch (cause) {
            if (cause instanceof ApiError && cause.status === 401) {
                await logout();
                return;
            }
            setError(cause instanceof ApiError ? cause.message : 'Não foi possível carregar esta questão.');
        }
        finally {
            setLoading(false);
        }
    }, [id, logout, token]);
    useEffect(() => { void Promise.resolve().then(() => load()); }, [load]);
    async function verify() {
        if (!question || !selected || !token)
            return;
        setChecking(true);
        setError('');
        try {
            setAnswer(await apiRequest('/api/questoes/verificar', {
                method: 'POST', token, body: { idq: question.idq, respostaUsuario: selected },
            }));
        }
        catch (cause) {
            if (cause instanceof ApiError && cause.status === 401) {
                await logout();
                return;
            }
            setError(cause instanceof ApiError ? cause.message : 'Não foi possível conferir sua resposta.');
        }
        finally {
            setChecking(false);
        }
    }
    if (loading)
        return <Page><TextLink title="‹  Voltar para questões" onPress={() => router.back()}/><LoadingState label="Carregando questão…"/></Page>;
    if (!question)
        return <Page><TextLink title="‹  Voltar para questões" onPress={() => router.back()}/>{error ? <Notice>{error}</Notice> : null}<PrimaryButton title="Tentar novamente" onPress={() => load()}/></Page>;
    const choices = [question.alternativa_a, question.alternativa_b, question.alternativa_c, question.alternativa_d];
    return (<Page>
      <TextLink title="‹  Voltar para questões" onPress={() => router.back()}/>
      <Card style={styles.questionPanel}>
        <View style={styles.meta}><Text style={styles.exam}>{displayVestibularName(question.vestibular)}{question.ano ? ` • ${question.ano}` : ''}</Text><DifficultyBadge difficulty={question.dificuldade}/></View>
        {isDemonstrationQuestion(question) ? <Text style={styles.demoNote}>Questão demonstrativa · origem não confirmada</Text> : null}
        <Text style={styles.topic}>{question.topico}</Text>
        <Text style={styles.prompt}>{question.enunciado}</Text>
        <View style={styles.choices}>
          {choices.map((choice, index) => {
            const letter = alternatives[index];
            const chosen = selected === letter;
            return (<Pressable key={letter} onPress={() => { setSelected((current) => current === letter ? '' : letter); setAnswer(null); }} style={({ pressed }) => [styles.choice, chosen && styles.choiceSelected, pressed && styles.choicePressed]} accessibilityRole="radio" accessibilityState={{ selected: chosen }}>
                <View style={[styles.letter, chosen && styles.letterSelected]}><Text style={[styles.letterText, chosen && styles.letterTextSelected]}>{letter}</Text></View>
                <Text style={styles.choiceText}>{choice}</Text>
              </Pressable>);
        })}
        </View>
        {error ? <Notice>{error}</Notice> : null}
        {answer ? (<Card style={[styles.feedback, answer.correta ? styles.correct : styles.incorrect]}>
            <Text style={styles.feedbackTitle}>{answer.correta ? 'Muito bem! Resposta correta.' : `Quase! A resposta correta é ${question.resposta_correta}.`}</Text>
            {answer.comentario ? <Text style={styles.comment}>{answer.comentario}</Text> : null}
            {answer.conteudo_complementar ? <Text style={styles.complement}>Material de apoio: {answer.conteudo_complementar}</Text> : null}
          </Card>) : null}
        <PrimaryButton title="Conferir resposta" onPress={verify} loading={checking} disabled={!selected}/>
      </Card>
      {question.imagem_url ? <TextLink title="Ver imagem da questão" onPress={() => Linking.openURL(question.imagem_url).catch(() => setError('Não foi possível abrir a imagem.'))}/> : null}
      {question.fonte_url ? <TextLink title="Abrir fonte da prova" onPress={() => Linking.openURL(question.fonte_url).catch(() => setError('Não foi possível abrir a fonte.'))}/> : null}
    </Page>);
}
const styles = StyleSheet.create({
    questionPanel: { backgroundColor: colors.navy, borderColor: colors.borderDark },
    meta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    exam: { color: '#A5B4FC', fontWeight: '900', fontSize: 13 },
    topic: { color: '#CBD5E1', fontSize: 13, fontWeight: '700' },
    demoNote: { color: '#CBD5E1', fontSize: 11, lineHeight: 16 },
    prompt: { color: '#FFFFFF', fontSize: 21, lineHeight: 30, fontWeight: '800', marginTop: 8, marginBottom: 10 },
    choices: { gap: 10 },
    choice: { minHeight: 60, flexDirection: 'row', gap: 12, alignItems: 'center', padding: 12, borderRadius: 14, backgroundColor: colors.input, borderWidth: 1, borderColor: colors.borderDark },
    choiceSelected: { borderColor: '#8B80F9', backgroundColor: '#332C71' },
    choicePressed: { opacity: 0.8 },
    letter: { width: 32, height: 32, borderRadius: 10, backgroundColor: '#334155', justifyContent: 'center', alignItems: 'center' },
    letterSelected: { backgroundColor: colors.blue },
    letterText: { color: '#FFFFFF', fontWeight: '900' },
    letterTextSelected: { color: '#FFFFFF' },
    choiceText: { color: '#E2E8F0', flex: 1, fontSize: 14, lineHeight: 20 },
    feedback: { marginTop: 8 },
    correct: { borderColor: '#86EFAC', backgroundColor: '#F0FDF4' },
    incorrect: { borderColor: '#FCA5A5', backgroundColor: '#FFF1F0' },
    feedbackTitle: { color: colors.ink, fontSize: 16, fontWeight: '900' },
    comment: { color: colors.ink, lineHeight: 21 },
    complement: { color: colors.ink, lineHeight: 21, marginTop: 8 },
});

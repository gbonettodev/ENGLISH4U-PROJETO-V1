import { useEffect, useMemo, useState } from 'react';
import { Link, router, useIsFocused } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/lib/auth';
import { apiRequest, ApiError } from '@/lib/api';
import { Brand, Card, Chip, DifficultyBadge, LoadingState, Notice, Page, PrimaryButton, SectionHeading } from '@/components/ui';
import { colors } from '@/constants/theme';
import { displayVestibularName, getVestibularFilterOptions, isDemonstrationQuestion } from '@/lib/vestibulares';
const emptyFilters = { vestibular: '', dificuldade: '', ano: '', topico: '' };
export default function QuestionsScreen() {
    const isFocused = useIsFocused();
    const { token, logout } = useAuth();
    const [options, setOptions] = useState({ vestibulares: [], dificuldades: [], topicos: [], anos: [] });
    const [questions, setQuestions] = useState([]);
    const [filters, setFilters] = useState(emptyFilters);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [questionError, setQuestionError] = useState('');
    const [optionsError, setOptionsError] = useState('');
    const [refreshVersion, setRefreshVersion] = useState(0);
    const exams = useMemo(() => getVestibularFilterOptions(options.vestibulares).map((item) => item.value), [options.vestibulares]);
    const years = useMemo(() => options.anos.map(String), [options.anos]);
    const error = questionError || optionsError;
    const hasFilters = Object.values(filters).some(Boolean);
    useEffect(() => {
        if (!isFocused || !token)
            return;
        let active = true;
        const query = new URLSearchParams({ limit: '100' });
        for (const [name, value] of Object.entries(filters)) {
            if (value)
                query.set(name, value);
        }
        async function loadQuestions() {
            try {
                const result = await apiRequest(`/api/questoes?${query}`, { token });
                if (active) {
                    setQuestions(result);
                    setQuestionError('');
                }
            }
            catch (cause) {
                if (!active)
                    return;
                if (cause instanceof ApiError && cause.status === 401) {
                    await logout();
                }
                else {
                    setQuestionError(cause instanceof ApiError ? cause.message : 'Não foi possível carregar as questões.');
                }
            }
            finally {
                if (active) {
                    setRefreshing(false);
                    setLoading(false);
                }
            }
        }
        void loadQuestions();
        return () => { active = false; };
    }, [filters, isFocused, logout, refreshVersion, token]);
    useEffect(() => {
        if (!isFocused || !token)
            return;
        let active = true;
        async function loadOptions() {
            try {
                const result = await apiRequest('/api/opcoes', { token });
                if (active) {
                    setOptions(result);
                    setOptionsError('');
                }
            }
            catch (cause) {
                if (!active)
                    return;
                if (cause instanceof ApiError && cause.status === 401) {
                    await logout();
                }
                else {
                    setOptionsError(cause instanceof ApiError ? cause.message : 'Não foi possível carregar os filtros.');
                }
            }
        }
        void loadOptions();
        return () => { active = false; };
    }, [isFocused, logout, refreshVersion, token]);
    function refresh(pull = false) {
        if (pull)
            setRefreshing(true);
        setLoading(true);
        setQuestionError('');
        setOptionsError('');
        setRefreshVersion((version) => version + 1);
    }
    function setFilter(key, value) {
        setLoading(true);
        setQuestionError('');
        setFilters((current) => ({ ...current, [key]: current[key] === value ? '' : value }));
    }
    function clearFilters() {
        if (!hasFilters)
            return;
        setLoading(true);
        setQuestionError('');
        setFilters(emptyFilters);
    }
    return (<Page scroll={false} contentStyle={styles.page}>
      <FlagBackground />
      <View style={styles.topbar}>
        <Brand compact inverse/>
        <Pressable style={styles.logoutButton} onPress={() => { void logout(); }} accessibilityRole="button"><Text style={styles.logout}>Sair</Text></Pressable>
      </View>
      <ScrollView style={styles.scroller} contentContainerStyle={styles.scrollContent} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => refresh(true)} tintColor={colors.blue}/>} keyboardShouldPersistTaps="handled">
        <Card style={styles.filters}>
          <SectionHeading eyebrow="BIBLIOTECA" title="Encontre uma questão" description="Escolha entre os temas disponíveis ou explore tudo." tone="dark"/>
          <FilterGroup title="Vestibular" values={exams} displayValue={displayVestibularName} selected={filters.vestibular} onSelect={(value) => setFilter('vestibular', value)}/>
          <FilterGroup title="Ano" values={years} selected={filters.ano} onSelect={(value) => setFilter('ano', value)}/>
          <FilterGroup title="Dificuldade" values={options.dificuldades.map((item) => item.nivel)} selected={filters.dificuldade} onSelect={(value) => setFilter('dificuldade', value)}/>
          <FilterGroup title="Tema" values={options.topicos.map((item) => item.t_nome)} selected={filters.topico} onSelect={(value) => setFilter('topico', value)}/>
          <PrimaryButton title="Limpar filtros" onPress={clearFilters} variant="secondary"/>
        </Card>

        <View style={styles.listHeading}>
          <SectionHeading eyebrow="QUESTÕES PUBLICADAS" title={loading ? 'Carregando…' : questions.length === 1 ? '1 questão' : `${questions.length} questões`} tone="dark"/>
          <Pressable onPress={() => router.push('/questao/form')} style={styles.createButton} accessibilityRole="button">
            <Text style={styles.createButtonText}>+ Criar</Text>
          </Pressable>
        </View>

        {error ? <View style={styles.stateWrap}><Notice>{error}</Notice><PrimaryButton title="Tentar novamente" onPress={() => refresh()} variant="secondary"/></View> : null}
        {loading && !questions.length ? <LoadingState label="Buscando questões na API…"/> : null}
        {!loading && !error && !questions.length ? (<Card style={styles.empty}><Text style={styles.emptyTitle}>{hasFilters ? 'Nenhuma questão encontrada para estes filtros.' : 'Ainda não há questões publicadas.'}</Text></Card>) : null}
        {questions.map((question) => <QuestionCard key={question.idq} question={question}/>)}
      </ScrollView>
    </Page>);
}
function FlagBackground() {
    return (<View pointerEvents="none" style={styles.flagBackground}>
      {Array.from({ length: 13 }, (_, index) => (<View key={index} style={[
                styles.flagStripe,
                index % 2 === 0 ? styles.flagRedStripe : styles.flagWhiteStripe,
                { top: `${(index * 100) / 13}%`, height: `${100 / 13}%` },
            ]}/>))}
      <View style={styles.flagCanton}>
      </View>
    </View>);
}
function FilterGroup({ title, values, selected, onSelect, displayValue = (value) => value }) {
    if (!values.length)
        return null;
    return (<View style={styles.filterGroup}>
      <Text style={styles.filterTitle}>{title}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {values.map((value) => <Chip key={value} label={displayValue(value)} selected={selected === value} onPress={() => onSelect(value)} tone="dark"/>)}
      </ScrollView>
    </View>);
}
function QuestionCard({ question }) {
    return (<View style={styles.question}>
      <View style={styles.questionMeta}><Text style={styles.exam}>{displayVestibularName(question.vestibular || 'Vestibular')}</Text><DifficultyBadge difficulty={question.dificuldade}/></View>
      {isDemonstrationQuestion(question) ? <Text style={styles.demoNote}>Questão demonstrativa · origem não confirmada</Text> : null}
      <Text style={styles.questionTitle} numberOfLines={3}>{question.enunciado}</Text>
      <Text style={styles.topic} numberOfLines={2}>{question.topico}{question.ano ? ` • ${question.ano}` : ''}</Text>
      <Link href={{ pathname: '/questao/[id]', params: { id: String(question.idq) } }} asChild>
        <Pressable accessibilityRole="button" hitSlop={8} style={({ pressed }) => [styles.openButton, pressed && styles.pressed]}>
          <Text style={styles.open}>Resolver questão</Text>
        </Pressable>
      </Link>
    </View>);
}
const styles = StyleSheet.create({
    page: { flex: 1, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 0, gap: 10 },
    flagBackground: { position: 'absolute', top: -10, bottom: 0, left: -16, right: -16, overflow: 'hidden' },
    flagStripe: { position: 'absolute', left: 0, right: 0 },
    flagRedStripe: { backgroundColor: '#8D1C2B' },
    flagWhiteStripe: { backgroundColor: '#DCDCDC' },
    flagCanton: { position: 'absolute', top: 0, left: 0, width: '40%', height: '53.85%', backgroundColor: '#2D2D52' },
    topbar: { minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, backgroundColor: colors.navy, borderRadius: 15, position: 'relative' },
    logoutButton: { position: 'absolute', right: 8, zIndex: 1 },
    logout: { color: '#FCA5A5', fontWeight: '800', paddingHorizontal: 12, paddingVertical: 9 },
    scroller: { flex: 1 },
    scrollContent: { paddingBottom: 24, gap: 14 },
    filters: { padding: 16, gap: 12, backgroundColor: colors.navy, borderColor: colors.navy },
    filterGroup: { gap: 7 },
    filterTitle: { color: '#E2E8F0', fontWeight: '800', fontSize: 12 },
    chips: { gap: 7, paddingRight: 12 },
    listHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginTop: 4, padding: 14, borderRadius: 16, backgroundColor: colors.navy },
    createButton: { backgroundColor: colors.blue, paddingHorizontal: 14, paddingVertical: 11, borderRadius: 12 },
    createButtonText: { color: '#FFFFFF', fontSize: 12, fontWeight: '900' },
    stateWrap: { gap: 10 },
    empty: { alignItems: 'center', paddingVertical: 28 },
    emptyTitle: { fontSize: 18, fontWeight: '900', color: colors.ink },
    question: { borderWidth: 1, borderColor: colors.borderDark, borderRadius: 18, backgroundColor: colors.navy, padding: 16, gap: 12 },
    pressed: { opacity: 0.78 },
    questionMeta: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
    exam: { color: colors.blue, backgroundColor: colors.blueSoft, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 7, overflow: 'hidden', fontSize: 11, fontWeight: '900' },
    demoNote: { color: '#CBD5E1', fontSize: 11, lineHeight: 16 },
    questionTitle: { color: '#FFFFFF', fontSize: 16, lineHeight: 23, fontWeight: '700' },
    topic: { color: '#CBD5E1', fontSize: 12, lineHeight: 18 },
    openButton: { minHeight: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.blue, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10 },
    open: { color: '#FFFFFF', fontWeight: '900', fontSize: 13 },
});

import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/lib/auth';
import { apiRequest, ApiError } from '@/lib/api';
import { Card, Chip, Field, LoadingState, Notice, Page, PrimaryButton, SectionHeading, TextLink } from '@/components/ui';
import { colors } from '@/constants/theme';
import { getVestibularFormOptions } from '@/lib/vestibulares';
const initialDraft = {
    enunciado: '', alternativa_a: '', alternativa_b: '', alternativa_c: '', alternativa_d: '',
    resposta_correta: '', comentario: '', conteudo_complementar: '', imagem_url: '',
    ano: '', fonte_url: '', vestibular_nome: '', topico_nome: '',
    vestibular_id: '', dificuldade_id: '', topico_id: '',
};
export default function QuestionFormScreen() {
    const { id } = useLocalSearchParams();
    const { user, ready, token, logout } = useAuth();
    const [draft, setDraft] = useState(initialDraft);
    const [originalExamId, setOriginalExamId] = useState('');
    const [options, setOptions] = useState({ vestibulares: [], dificuldades: [], topicos: [], anos: [] });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    useEffect(() => {
        if (!token)
            return;
        let active = true;
        async function load() {
            setLoading(true);
            setError('');
            try {
                const [lookup, question] = await Promise.all([
                    apiRequest('/api/opcoes', { token }),
                    id ? apiRequest(`/api/questoes/id/${id}`, { token }) : null,
                ]);
                if (!active)
                    return;
                setOptions(lookup);
                setOriginalExamId(question ? String(question.vestibular_id) : '');
                if (question) {
                    setDraft({
                        enunciado: question.enunciado,
                        alternativa_a: question.alternativa_a,
                        alternativa_b: question.alternativa_b,
                        alternativa_c: question.alternativa_c,
                        alternativa_d: question.alternativa_d,
                        resposta_correta: question.resposta_correta,
                        comentario: question.comentario ?? '',
                        conteudo_complementar: question.conteudo_complementar ?? '',
                        imagem_url: question.imagem_url ?? '',
                        ano: question.ano ? String(question.ano) : '',
                        fonte_url: question.fonte_url ?? '',
                        vestibular_nome: '',
                        topico_nome: '',
                        vestibular_id: String(question.vestibular_id),
                        dificuldade_id: String(question.dificuldade_id),
                        topico_id: String(question.topico_id),
                    });
                }
                else {
                    setDraft(initialDraft);
                }
            }
            catch (cause) {
                if (!active)
                    return;
                if (cause instanceof ApiError && cause.status === 401) {
                    await logout();
                    return;
                }
                setError(cause instanceof ApiError ? cause.message : 'Não foi possível abrir o formulário.');
            }
            finally {
                if (active)
                    setLoading(false);
            }
        }
        void load();
        return () => { active = false; };
    }, [id, logout, token]);
    function update(field, value) {
        setDraft((current) => ({ ...current, [field]: value }));
    }
    function selectExam(value) {
        const next = draft.vestibular_id === value ? '' : value;
        const picked = options.vestibulares.find((item) => String(item.idv) === next);
        const authorial = picked?.nome.toLocaleLowerCase('pt-BR').includes('autoral') || picked?.nome.toLocaleLowerCase('pt-BR').includes('simulado english4u');
        setDraft((current) => ({
            ...current,
            vestibular_id: next,
            ...(authorial ? { ano: '', fonte_url: '' } : {}),
        }));
    }
    function isAuthorialSelection() {
        const picked = options.vestibulares.find((item) => String(item.idv) === draft.vestibular_id);
        const label = picked?.nome.toLocaleLowerCase('pt-BR') || '';
        return label.includes('autoral') || label.includes('simulado english4u');
    }
    async function save() {
        setError('');
        if (draft.enunciado.trim().length < 10)
            return setError('O enunciado precisa ter pelo menos 10 caracteres.');
        if ([draft.alternativa_a, draft.alternativa_b, draft.alternativa_c, draft.alternativa_d].some((value) => !value.trim()))
            return setError('Preencha as quatro alternativas.');
        if (!['A', 'B', 'C', 'D'].includes(draft.resposta_correta))
            return setError('Selecione a alternativa correta.');
        if ((!draft.vestibular_id || draft.vestibular_id === 'outro') && draft.vestibular_nome.trim().length < 2)
            return setError('Selecione um vestibular ou informe o nome em “Outro”.');
        if (!draft.dificuldade_id)
            return setError('Selecione uma dificuldade.');
        if ((!draft.topico_id || draft.topico_id === 'outro') && draft.topico_nome.trim().length < 2)
            return setError('Selecione um tema ou informe o tema em “Outro”.');
        const authorial = isAuthorialSelection();
        if (draft.ano && !/^\d{4}$/.test(draft.ano))
            return setError('O ano deve ter quatro dígitos.');
        if (!authorial && !draft.fonte_url.trim())
            return setError('Informe o link da prova para confirmar o vestibular.');
        if (!authorial && draft.fonte_url.trim() && !/^https?:\/\//i.test(draft.fonte_url.trim()))
            return setError('O link da fonte deve começar com http:// ou https://.');
        if (!token)
            return setError('Entre na sua conta antes de salvar.');
        const body = {
            ...draft,
            vestibular_id: draft.vestibular_id && draft.vestibular_id !== 'outro' ? Number(draft.vestibular_id) : null,
            vestibular_nome: draft.vestibular_id === 'outro' ? draft.vestibular_nome.trim() : null,
            topico_id: draft.topico_id && draft.topico_id !== 'outro' ? Number(draft.topico_id) : null,
            topico_nome: draft.topico_id === 'outro' ? draft.topico_nome.trim() : null,
            dificuldade_id: Number(draft.dificuldade_id),
            ano: authorial || !draft.ano ? null : Number(draft.ano),
            fonte_url: authorial ? null : draft.fonte_url.trim(),
            comentario: draft.comentario || null,
            conteudo_complementar: draft.conteudo_complementar || null,
            imagem_url: draft.imagem_url || null,
        };
        setSaving(true);
        try {
            await apiRequest(id ? `/api/questoes/id/${id}` : '/api/questoes', {
                method: id ? 'PUT' : 'POST', token, body,
            });
            router.back();
        }
        catch (cause) {
            if (cause instanceof ApiError && cause.status === 401) {
                await logout();
                return;
            }
            setError(cause instanceof ApiError ? cause.message : 'Não foi possível salvar a questão.');
        }
        finally {
            setSaving(false);
        }
    }
    if (!ready || !user || loading)
        return <Page><TextLink title="‹  Voltar" onPress={() => router.back()}/><LoadingState label={id ? 'Abrindo a questão…' : 'Preparando o cadastro…'}/></Page>;
    const examOptions = getVestibularFormOptions(options.vestibulares, originalExamId);
    return (<Page>
      <TextLink title="‹  Voltar" onPress={() => router.back()}/>
      <SectionHeading eyebrow="CONTRIBUIÇÃO" title={id ? 'Editar questão' : 'Nova questão'} description="Revise o conteúdo antes de publicar. Campos com * são obrigatórios."/>
      {error ? <Notice>{error}</Notice> : null}
      <Card style={styles.formCard}>
        <Field label="Enunciado *" tone="dark" value={draft.enunciado} onChangeText={(value) => update('enunciado', value)} placeholder="Digite o texto da questão" multiline textAlignVertical="top" style={styles.multiline}/>
        <Field label="Alternativa A *" tone="dark" value={draft.alternativa_a} onChangeText={(value) => update('alternativa_a', value)} multiline style={styles.multilineShort}/>
        <Field label="Alternativa B *" tone="dark" value={draft.alternativa_b} onChangeText={(value) => update('alternativa_b', value)} multiline style={styles.multilineShort}/>
        <Field label="Alternativa C *" tone="dark" value={draft.alternativa_c} onChangeText={(value) => update('alternativa_c', value)} multiline style={styles.multilineShort}/>
        <Field label="Alternativa D *" tone="dark" value={draft.alternativa_d} onChangeText={(value) => update('alternativa_d', value)} multiline style={styles.multilineShort}/>
      </Card>
      <Card style={styles.formCard}>
        <ChoiceGroup label="Resposta correta *" values={['A', 'B', 'C', 'D']} selected={draft.resposta_correta} onSelect={(value) => update('resposta_correta', draft.resposta_correta === value ? '' : value)}/>
        <ChoiceGroup label="Vestibular *" values={[...examOptions, { label: 'Outro', value: 'outro' }]} selected={draft.vestibular_id} onSelect={selectExam}/>
        {draft.vestibular_id === 'outro' ? <Field label="Nome do vestibular *" tone="dark" value={draft.vestibular_nome} onChangeText={(value) => update('vestibular_nome', value)} placeholder="Digite o nome" maxLength={80}/> : null}
        {!isAuthorialSelection() && draft.vestibular_id ? <>
          <Field label="Ano" tone="dark" value={draft.ano} onChangeText={(value) => update('ano', value.replace(/\D/g, '').slice(0, 4))} placeholder="Opcional, ex.: 2025" keyboardType="number-pad" maxLength={4} clearButtonMode="while-editing"/>
          <Field label="Link da fonte oficial *" tone="dark" value={draft.fonte_url} onChangeText={(value) => update('fonte_url', value)} placeholder="https://..." keyboardType="url" autoCapitalize="none"/>
        </> : null}
        {isAuthorialSelection() ? <Text style={styles.hint}>Questões autorais não são atribuídas a um vestibular real e não exibem ano.</Text> : null}
        <ChoiceGroup label="Dificuldade *" values={options.dificuldades.map((item) => ({ label: item.nivel, value: String(item.idd) }))} selected={draft.dificuldade_id} onSelect={(value) => update('dificuldade_id', draft.dificuldade_id === value ? '' : value)}/>
        <ChoiceGroup label="Tema *" values={[...options.topicos.map((item) => ({ label: item.t_nome, value: String(item.idt) })), { label: 'Outro', value: 'outro' }]} selected={draft.topico_id} onSelect={(value) => update('topico_id', draft.topico_id === value ? '' : value)}/>
        {draft.topico_id === 'outro' ? <><Field label="Novo tema *" tone="dark" value={draft.topico_nome} onChangeText={(value) => update('topico_nome', value)} placeholder="Digite o tema" maxLength={180}/><Text style={styles.hint}>Depois de publicar, este tema ficará disponível nos filtros predefinidos.</Text></> : null}
        <Field label="Comentário / explicação" tone="dark" value={draft.comentario} onChangeText={(value) => update('comentario', value)} placeholder="Explique a resposta" multiline textAlignVertical="top" style={styles.multiline}/>
        <Field label="Material de apoio" tone="dark" value={draft.conteudo_complementar} onChangeText={(value) => update('conteudo_complementar', value)} placeholder="Resumo ou dica de estudo" multiline textAlignVertical="top" style={styles.multiline}/>
        <Field label="Link da imagem" tone="dark" value={draft.imagem_url} onChangeText={(value) => update('imagem_url', value)} placeholder="https://..." keyboardType="url" autoCapitalize="none"/>
      </Card>
      <PrimaryButton title={id ? 'Salvar alterações' : 'Publicar questão'} onPress={save} loading={saving}/>
    </Page>);
}
function ChoiceGroup({ label, values, selected, onSelect }) {
    return (<View style={styles.choiceGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.chips}>
        {values.map((item) => {
            const option = typeof item === 'string' ? { label: item, value: item } : item;
            return <Chip key={option.value} label={option.label} selected={selected === option.value} onPress={() => onSelect(option.value)}/>;
        })}
      </View>
    </View>);
}
const styles = StyleSheet.create({
    formCard: { gap: 14, backgroundColor: colors.navy, borderColor: colors.borderDark },
    multiline: { minHeight: 110, paddingTop: 13 },
    multilineShort: { minHeight: 72, paddingTop: 12 },
    choiceGroup: { gap: 8 },
    label: { color: '#E2E8F0', fontSize: 13, fontWeight: '800' },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
    hint: { color: '#CBD5E1', fontSize: 12, lineHeight: 18 },
});

import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { API_BASE_URL } from '../lib/api';
import '../styles/styles.css';
import { getVestibularFormOptions } from '../lib/vestibulares';

const emptyDraft = {
  enunciado: '', alternativa_a: '', alternativa_b: '', alternativa_c: '', alternativa_d: '',
  resposta_correta: '', comentario: '', conteudo_complementar: '', imagem_url: '',
  vestibular_id: '', vestibular_nome: '', ano: '', fonte_url: '',
  dificuldade_id: '', topico_id: '', topico_nome: '',
};

function QuestionForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const token = localStorage.getItem('jwtToken');
  const [draft, setDraft] = useState(emptyDraft);
  const [originalExamId, setOriginalExamId] = useState('');
  const [options, setOptions] = useState({ vestibulares: [], dificuldades: [], topicos: [] });
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const isAuthorial = useMemo(() => {
    const name = options.vestibulares.find((item) => String(item.idv) === draft.vestibular_id)?.nome?.toLocaleLowerCase('pt-BR') || '';
    return name.includes('autoral') || name.includes('simulado english4u');
  }, [draft.vestibular_id, options.vestibulares]);

  useEffect(() => {
    if (!token) { navigate('/', { replace: true }); return; }
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const requestOptions = { headers: { Authorization: `Bearer ${token}` } };
        const [response, questionResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/api/opcoes`, requestOptions),
          id ? fetch(`${API_BASE_URL}/api/questoes/id/${id}`, requestOptions) : null,
        ]);
        if (!active) return;
        if (response.status === 401 || questionResponse?.status === 401) {
          localStorage.removeItem('jwtToken');
          navigate('/', { replace: true });
          return;
        }
        const foundOptions = await response.json();
        if (!response.ok) throw new Error(foundOptions.erro || 'Não foi possível carregar as opções.');
        const question = questionResponse ? await questionResponse.json() : null;
        if (questionResponse && !questionResponse.ok) throw new Error(question?.erro || 'Não foi possível carregar a questão.');
        if (!active) return;

        setOptions(foundOptions);
        setOriginalExamId(question ? String(question.vestibular_id) : '');
        if (question) {
          setDraft({
            enunciado: question.enunciado || '', alternativa_a: question.alternativa_a || '',
            alternativa_b: question.alternativa_b || '', alternativa_c: question.alternativa_c || '',
            alternativa_d: question.alternativa_d || '', resposta_correta: question.resposta_correta || '',
            comentario: question.comentario || '', conteudo_complementar: question.conteudo_complementar || '',
            imagem_url: question.imagem_url || '', vestibular_id: String(question.vestibular_id || ''),
            vestibular_nome: '', ano: question.ano ? String(question.ano) : '',
            fonte_url: question.fonte_url || '', dificuldade_id: String(question.dificuldade_id || ''),
            topico_id: String(question.topico_id || ''), topico_nome: '',
          });
        } else {
          setDraft(emptyDraft);
        }
      } catch (cause) {
        if (active) setError(cause.message || 'Não foi possível abrir o formulário.');
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [id, navigate, token]);

  function update(key, value) { setDraft((current) => ({ ...current, [key]: value })); }
  function toggle(key, value) { update(key, draft[key] === value ? '' : value); }
  function selectExam(value) {
    const next = draft.vestibular_id === value ? '' : value;
    const picked = options.vestibulares.find((item) => String(item.idv) === next)?.nome?.toLocaleLowerCase('pt-BR') || '';
    setDraft((current) => ({ ...current, vestibular_id: next, ...(picked.includes('autoral') || picked.includes('simulado english4u') ? { ano: '', fonte_url: '' } : {}) }));
  }

  async function save(event) {
    event.preventDefault();
    if (saving) return;
    setError('');
    if (draft.enunciado.trim().length < 10) return setError('O enunciado precisa ter pelo menos 10 caracteres.');
    if ([draft.alternativa_a, draft.alternativa_b, draft.alternativa_c, draft.alternativa_d].some((value) => !value.trim())) return setError('Preencha as quatro alternativas.');
    if (!['A', 'B', 'C', 'D'].includes(draft.resposta_correta)) return setError('Selecione a alternativa correta.');
    if ((!draft.vestibular_id || draft.vestibular_id === 'outro') && draft.vestibular_nome.trim().length < 2) return setError('Selecione um vestibular ou informe o nome em “Outro”.');
    if (!draft.dificuldade_id) return setError('Selecione uma dificuldade.');
    if ((!draft.topico_id || draft.topico_id === 'outro') && draft.topico_nome.trim().length < 2) return setError('Selecione um tema ou informe o tema em “Outro”.');
    if (draft.ano && !/^\d{4}$/.test(draft.ano)) return setError('O ano deve ter quatro dígitos.');
    if (!isAuthorial && !draft.fonte_url.trim()) return setError('Informe o link da prova para confirmar o vestibular.');
    if (!isAuthorial && !/^https?:\/\//i.test(draft.fonte_url.trim())) return setError('O link da fonte deve começar com http:// ou https://.');

    const body = {
      enunciado: draft.enunciado.trim(), alternativa_a: draft.alternativa_a.trim(),
      alternativa_b: draft.alternativa_b.trim(), alternativa_c: draft.alternativa_c.trim(),
      alternativa_d: draft.alternativa_d.trim(), resposta_correta: draft.resposta_correta,
      comentario: draft.comentario.trim() || null, conteudo_complementar: draft.conteudo_complementar.trim() || null,
      imagem_url: draft.imagem_url.trim() || null,
      vestibular_id: draft.vestibular_id && draft.vestibular_id !== 'outro' ? Number(draft.vestibular_id) : null,
      vestibular_nome: draft.vestibular_id === 'outro' ? draft.vestibular_nome.trim() : null,
      ano: isAuthorial || !draft.ano ? null : Number(draft.ano),
      fonte_url: isAuthorial ? null : draft.fonte_url.trim(),
      dificuldade_id: Number(draft.dificuldade_id),
      topico_id: draft.topico_id && draft.topico_id !== 'outro' ? Number(draft.topico_id) : null,
      topico_nome: draft.topico_id === 'outro' ? draft.topico_nome.trim() : null,
    };
    setSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/questoes${id ? `/id/${id}` : ''}`, {
        method: id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (response.status === 401) { localStorage.removeItem('jwtToken'); navigate('/', { replace: true }); return; }
      if (!response.ok) throw new Error(result.erro || 'Não foi possível salvar a questão.');
      navigate(id ? `/questao/${id}` : '/home', { replace: true });
    } catch (cause) {
      setError(cause.message || 'Não foi possível salvar a questão.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="app-container"><header className="hero"><div className="logo">English4U</div></header><main><p className="no-questions">Carregando formulário...</p></main></div>;

  return (
    <div className="app-container">
      <header className="hero form-hero"><nav className="navbar"><div className="logo">English4U</div><button type="button" className="secondary btn-nav" onClick={() => navigate(-1)}>Voltar</button></nav>
        <div className="hero-content"><h1>{id ? 'Editar questão' : 'Criar questão'}</h1><p>Preencha os dados e confira a fonte antes de publicar.</p></div>
      </header>
      <main>
        {error && <p className="form-error" role="alert">{error}</p>}
        <form className="question-form" onSubmit={save}>
          <section className="panel form-panel">
            <h2>Conteúdo da questão</h2>
            <label className="form-field">Enunciado *<textarea required minLength={10} value={draft.enunciado} onChange={(event) => update('enunciado', event.target.value)} /></label>
            {['a', 'b', 'c', 'd'].map((letter) => <label className="form-field" key={letter}>Alternativa {letter.toUpperCase()} *<textarea required value={draft[`alternativa_${letter}`]} onChange={(event) => update(`alternativa_${letter}`, event.target.value)} /></label>)}
            <ChoiceGroup label="Resposta correta *" options={['A', 'B', 'C', 'D'].map((value) => ({ value, label: value }))} selected={draft.resposta_correta} onSelect={(value) => toggle('resposta_correta', value)} />
          </section>
          <section className="panel form-panel">
            <h2>Classificação</h2>
            <ChoiceGroup label="Vestibular *" options={[...getVestibularFormOptions(options.vestibulares, originalExamId), { value: 'outro', label: 'Outro' }]} selected={draft.vestibular_id} onSelect={selectExam} />
            {draft.vestibular_id === 'outro' && <label className="form-field">Nome do vestibular *<input required value={draft.vestibular_nome} onChange={(event) => update('vestibular_nome', event.target.value)} maxLength={80} /></label>}
            {!isAuthorial && draft.vestibular_id && <>
              <label className="form-field">Ano (opcional)<input inputMode="numeric" maxLength={4} placeholder="Ex.: 2025" value={draft.ano} onChange={(event) => update('ano', event.target.value.replace(/\D/g, '').slice(0, 4))} /></label>
              <label className="form-field">Link da fonte oficial *<input type="url" required placeholder="https://..." value={draft.fonte_url} onChange={(event) => update('fonte_url', event.target.value)} /></label>
            </>}
            {isAuthorial && <p className="form-hint">Questões autorais não recebem ano nem são atribuídas a uma prova real.</p>}
            <ChoiceGroup label="Dificuldade *" options={options.dificuldades.map((item) => ({ value: String(item.idd), label: item.nivel }))} selected={draft.dificuldade_id} onSelect={(value) => toggle('dificuldade_id', value)} />
            <ChoiceGroup label="Tema *" options={[...options.topicos.map((item) => ({ value: String(item.idt), label: item.t_nome })), { value: 'outro', label: 'Outro' }]} selected={draft.topico_id} onSelect={(value) => toggle('topico_id', value)} />
            {draft.topico_id === 'outro' && <><label className="form-field">Novo tema *<input required value={draft.topico_nome} onChange={(event) => update('topico_nome', event.target.value)} maxLength={180} /></label><p className="form-hint">Depois de publicar, este tema ficará disponível nas opções predefinidas dos filtros.</p></>}
            <label className="form-field">Explicação<textarea value={draft.comentario} onChange={(event) => update('comentario', event.target.value)} /></label>
            <label className="form-field">Material de apoio<textarea value={draft.conteudo_complementar} onChange={(event) => update('conteudo_complementar', event.target.value)} /></label>
            <label className="form-field">Link de imagem (opcional)<input type="url" value={draft.imagem_url} onChange={(event) => update('imagem_url', event.target.value)} /></label>
          </section>
          <div className="button-row form-actions"><button type="submit" disabled={saving}>{saving ? 'Salvando...' : id ? 'Salvar alterações' : 'Publicar questão'}</button><button type="button" className="secondary" disabled={saving} onClick={() => navigate(-1)}>Cancelar</button></div>
        </form>
      </main>
    </div>
  );
}

function ChoiceGroup({ label, options, selected, onSelect }) {
  return <fieldset className="choice-fieldset"><legend>{label}</legend><div className="choice-options">{options.map((option) => <button type="button" key={option.value} aria-pressed={selected === option.value} className={`choice-option${selected === option.value ? ' selected' : ''}`} onClick={() => onSelect(option.value)}>{option.label}</button>)}</div></fieldset>;
}

export default QuestionForm;

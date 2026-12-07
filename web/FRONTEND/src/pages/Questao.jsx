import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import '../styles/styles.css';
import { API_BASE_URL } from '../lib/api';
import { displayVestibularName, isDemonstrationQuestion } from '../lib/vestibulares';

function Questao() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [questao, setQuestao] = useState(null);
  const [selecionada, setSelecionada] = useState('');
  const [resultado, setResultado] = useState(null);
  const [checando, setChecando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState('');
  const token = localStorage.getItem('jwtToken');
  let usuario = null;
  try { usuario = JSON.parse(localStorage.getItem('usuario') || 'null'); } catch { /* Perfil inválido: mantém a questão como não atribuída. */ }

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/questoes/id/${id}`, { headers: { Authorization: `Bearer ${token}` } });
        const data = await response.json();
        if (response.status === 401) { localStorage.removeItem('jwtToken'); navigate('/', { replace: true }); return; }
        if (!response.ok) throw new Error(data.erro || 'Não foi possível buscar a questão.');
        if (mounted) setQuestao(data);
      } catch (cause) {
        if (mounted) setErro(cause.message || 'Erro ao carregar a questão. Verifique a conexão com o servidor.');
      }
    })();
    return () => { mounted = false; };
  }, [id, navigate, token]);

  async function conferirResposta() {
    if (!selecionada || !questao || checando) return;
    setChecando(true);
    setErro('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/questoes/verificar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ idq: questao.idq, respostaUsuario: selecionada }),
      });
      const data = await response.json();
      if (response.status === 401) { localStorage.removeItem('jwtToken'); navigate('/', { replace: true }); return; }
      if (!response.ok) throw new Error(data.erro || 'Não foi possível conferir a resposta.');
      setResultado(data);
    } catch (cause) {
      setErro(cause.message || 'Não foi possível conferir a resposta.');
    } finally {
      setChecando(false);
    }
  }

  async function excluirQuestao() {
    if (!questao || !isOwner || excluindo) return;
    if (!window.confirm('Excluir esta questão? Essa ação não pode ser desfeita.')) return;
    setExcluindo(true);
    setErro('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/questoes/id/${questao.idq}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.status === 401) {
        localStorage.removeItem('jwtToken');
        navigate('/', { replace: true });
        return;
      }
      if (!response.ok) throw new Error(data.erro || 'Não foi possível excluir a questão.');
      navigate('/home', { replace: true });
    } catch (cause) {
      setErro(cause.message || 'Não foi possível excluir a questão.');
    } finally {
      setExcluindo(false);
    }
  }

  if (erro && !questao) return <main><section className="panel question-detail"><h2 className="form-error">{erro}</h2><button className="secondary" onClick={() => navigate('/home')}>Voltar para a Home</button></section></main>;
  if (!questao) return <main><p className="no-questions">Carregando questão...</p></main>;

  const alternativas = ['a', 'b', 'c', 'd'];
  const isOwner = Number(usuario?.id) === Number(questao.usuario_id) && Boolean(questao.usuario_id);

  return (
    <main>
      <section className="panel question-detail">
        <div className="detail-actions">
          <button className="secondary" onClick={() => navigate('/home')}>← Voltar</button>
          {isOwner && <div className="owner-actions">
            <button className="secondary" disabled={excluindo} onClick={() => navigate(`/questao/${questao.idq}/editar`)}>Editar questão</button>
            <button className="delete-question" disabled={excluindo} onClick={excluirQuestao}>{excluindo ? 'Excluindo…' : 'Excluir questão'}</button>
          </div>}
        </div>
        <div className="question-header">
          <span className="vestibular-badge">{displayVestibularName(questao.vestibular)}</span>
          <span className={`difficulty-badge ${questao.dificuldade === 'Fácil' ? 'facil' : questao.dificuldade === 'Médio' ? 'medio' : 'dificil'}`}>{questao.dificuldade}</span>
        </div>
        {isDemonstrationQuestion(questao) && <p className="demo-note">Questão demonstrativa · origem oficial não confirmada</p>}
        <div className="question-meta detail-meta"><span>{questao.topico}</span>{questao.ano ? <span>{questao.ano}</span> : null}</div>
        <h2 className="question-prompt">{questao.enunciado}</h2>
        <div className="answer-options" role="radiogroup" aria-label="Alternativas">
          {alternativas.map((letter) => {
            const value = letter.toUpperCase();
            const selected = selecionada === value;
            return <button key={letter} type="button" role="radio" aria-checked={selected} className={`answer-option${selected ? ' selected' : ''}`} onClick={() => { setSelecionada((current) => current === value ? '' : value); setResultado(null); }}>
              <strong>{value})</strong><span>{questao[`alternativa_${letter}`]}</span>
            </button>;
          })}
        </div>
        {erro && <p className="form-error" role="alert">{erro}</p>}
        <button className="check-answer" disabled={!selecionada || checando} onClick={conferirResposta}>{checando ? 'Conferindo...' : 'Conferir resposta'}</button>
        {resultado && <div className={`answer-feedback${resultado.correta ? ' correct' : ' incorrect'}`} role="status">
          <h3>{resultado.correta ? 'Resposta correta!' : `Resposta incorreta. A resposta certa é ${questao.resposta_correta}.`}</h3>
          {resultado.comentario && <p>{resultado.comentario}</p>}
          {resultado.conteudo_complementar && <p>{resultado.conteudo_complementar}</p>}
        </div>}
        {questao.fonte_url && <p className="source-link"><a href={questao.fonte_url} target="_blank" rel="noreferrer">Consultar fonte da prova ↗</a></p>}
        {questao.imagem_url && <p className="source-link"><a href={questao.imagem_url} target="_blank" rel="noreferrer">Ver imagem da questão ↗</a></p>}
      </section>
    </main>
  );
}

export default Questao;

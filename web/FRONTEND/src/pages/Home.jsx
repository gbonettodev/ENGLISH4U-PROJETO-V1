import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../lib/api';
import { displayVestibularName, getVestibularFilterOptions, isDemonstrationQuestion } from '../lib/vestibulares';

function Home() {
  const navigate = useNavigate();

  const [questoes, setQuestoes] = useState([]);
  const [vestibular, setVestibular] = useState('');
  const [dificuldade, setDificuldade] = useState('');
  const [ano, setAno] = useState('');
  const [topico, setTopico] = useState('');
  const [opcoes, setOpcoes] = useState({ vestibulares: [], dificuldades: [], topicos: [], anos: [] });
  const [erroOpcoes, setErroOpcoes] = useState('');

  const token = localStorage.getItem('jwtToken');
  const logout = useCallback(() => {
    localStorage.removeItem('jwtToken');
    localStorage.removeItem('usuario');
    navigate('/');
  }, [navigate]);

  // Função para buscar questões (chamada no clique do botão com os filtros)
  async function buscarQuestoes() {
    if (!token) return;

    try {
      const params = new URLSearchParams();

      if (vestibular) params.append('vestibular', vestibular);
      if (dificuldade) params.append('dificuldade', dificuldade); // Corrigido de difficulty para dificuldade
      if (ano) params.append('ano', ano);
      if (topico) params.append('topico', topico);

      const queryString = params.toString();
      const url = queryString
        ? `${API_BASE_URL}/api/questoes?${queryString}`
        : `${API_BASE_URL}/api/questoes`;

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        logout();
        return;
      }

      const dados = await response.json();
      setQuestoes(Array.isArray(dados) ? dados : []);
    } catch (error) {
      console.error('Erro ao buscar questões:', error);
    }
  }

  // Executa uma vez ao carregar o componente para trazer a lista inicial
  useEffect(() => {
    if (!token) {
      navigate('/');
      return;
    }

    async function carregarInicial() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/questoes`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (response.status === 401) {
          logout();
          return;
        }

        const dados = await response.json();
        setQuestoes(Array.isArray(dados) ? dados : []);
      } catch (error) {
        console.error(error);
      }
    }

    carregarInicial();
  }, [navigate, token, logout]);

  useEffect(() => {
    let mounted = true;
    async function carregarOpcoes() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/opcoes`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) throw new Error('Não foi possível carregar os filtros.');
        const dados = await response.json();
        if (mounted) {
          setOpcoes({
            vestibulares: Array.isArray(dados.vestibulares) ? dados.vestibulares : [],
            dificuldades: Array.isArray(dados.dificuldades) ? dados.dificuldades : [],
            topicos: Array.isArray(dados.topicos) ? dados.topicos : [],
            anos: Array.isArray(dados.anos) ? dados.anos : [],
          });
          setErroOpcoes('');
        }
      } catch {
        if (mounted) setErroOpcoes('Não foi possível carregar os filtros. Tente novamente.');
      }
    }
    if (token) carregarOpcoes();
    return () => { mounted = false; };
  }, [token]);

  const anosDisponiveis = opcoes.anos;
  const vestibularesParaFiltro = getVestibularFilterOptions(opcoes.vestibulares);

  return (
    <div className="app-container">
      <header className="hero">
        <nav className="navbar">
          <div className="logo">
            English4U
          </div>
          
          <div className="nav-actions">
            <button className="btn-nav btn-create-question" onClick={() => navigate('/questao/nova')}>
              Criar questão
            </button>
            <button
              className="secondary btn-nav"
              onClick={() => navigate('/sobre')}
            >
              Sobre
            </button>
            <button
              className="secondary btn-nav btn-sair"
              onClick={logout}
            >
              Sair
            </button>
          </div>
        </nav>

        <div className="hero-content">
          <h1>
            Prepare-se para os Vestibulares
          </h1>
          <p>
            Estude por dificuldade, vestibular, ano e categorias.
          </p>
        </div>
      </header>

      <main>
        <section className="panel filtrar-questoes">
          <h2>
            Filtrar Questões
          </h2>

          <div className="filters-grid filtros-container">
            <select
              value={vestibular}
              onChange={(e) => setVestibular(e.target.value)}
            >
              <option value="">Todos Vestibulares</option>
              {vestibularesParaFiltro.map((item) => (
                <option key={item.label} value={item.value}>{item.label}</option>
              ))}
            </select>

            <select
              value={dificuldade}
              onChange={(e) => setDificuldade(e.target.value)}
            >
              <option value="">Todas Dificuldades</option>
              {opcoes.dificuldades.map((item) => (
                <option key={item.idd} value={item.nivel}>{item.nivel}</option>
              ))}
            </select>

            <select
              value={ano}
              onChange={(e) => setAno(e.target.value)}
            >
              <option value="">Todos Anos</option>
              {anosDisponiveis.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>

            <select
              value={topico}
              onChange={(e) => setTopico(e.target.value)}
            >
              <option value="">Todos os temas</option>
              {opcoes.topicos.map((item) => (
                <option key={item.idt} value={item.t_nome}>{item.t_nome}</option>
              ))}
            </select>
          </div>

          <button
            className="btn-buscar"
            onClick={buscarQuestoes}
          >
            Buscar Questões
          </button>
          {erroOpcoes && <p role="status" className="no-questions">{erroOpcoes}</p>}
        </section>

        <section className="questions-section">
          <h2>
            Questões ({questoes.length})
          </h2>

          <div className="questions-grid">
            {Array.isArray(questoes) && questoes.length > 0 ? (
              questoes.map((questao) => (
                <div
                  key={questao.idq}
                  className="question-card"
                >
                  <div className="question-header">
                    <span className="vestibular-badge">
                      {displayVestibularName(questao.vestibular)}
                    </span>
                    <span className={`difficulty-badge ${
                      questao.dificuldade === 'Fácil' ? 'facil' : 
                      questao.dificuldade === 'Médio' ? 'medio' : 'dificil'
                    }`}>
                      {questao.dificuldade}
                    </span>
                  </div>
                  {isDemonstrationQuestion(questao) && <span className="demo-note">Questão demonstrativa · origem oficial não confirmada</span>}

                  <h3>
                    {questao.enunciado.length > 80
                      ? questao.enunciado.substring(0, 80) + '...'
                      : questao.enunciado}
                  </h3>

                  <div className="question-meta">
                    <span>
                      {questao.topico}
                    </span>
                    {questao.ano && <span>{questao.ano}</span>}
                  </div>

                  <button
                    onClick={() => navigate(`/questao/${questao.idq}`)}
                  >
                    Resolver
                  </button>
                </div>
              ))
            ) : (
              <p className="no-questions">Nenhuma questão encontrada para os filtros selecionados.</p>
            )}
          </div>
        </section>
      </main>

      <footer className="main-footer">
        <div className="footer-content">
          <p>&copy; {new Date().getFullYear()} English4U. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}

export default Home;

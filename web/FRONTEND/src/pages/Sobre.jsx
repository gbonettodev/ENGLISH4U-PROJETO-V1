import { useNavigate } from 'react-router-dom';
// Novo caminho apontando para a pasta assets/imgs
import fotoGrupo from '../assets/imgs/grupo.jpg'; 

function Sobre() {
  const navigate = useNavigate();

  return (
    <div className="app-container">
      <header className="hero">
        <nav className="navbar">
          <div className="logo">
            English4U
          </div>
          <div className="nav-actions">
            <button
              className="secondary btn-nav"
              onClick={() => navigate('/home')}
            >
              Voltar
            </button>
          </div>
        </nav>

        <div className="hero-content">
          <h1>Sobre o Projeto</h1>
        </div>
      </header>

      <main>
        <section className="panel about-panel">
          <div className="about-grid">
            
            <div className="about-text">
              <h2>Men's Caves</h2>
              <p>
                Criamos o English4U para ajudar estudantes a praticar inglês para vestibulares.
              </p>
              <p>
                Escolha questões por tema e dificuldade e revise suas respostas com as explicações.
              </p>
              
            </div>

            <div className="about-image-container">
              <img src={fotoGrupo} alt="Grupo Men's Caves" className="about-img" />
            </div>

          </div>
        </section>
      </main>

      <footer className="main-footer">
        <div className="footer-content">
          <p>&copy; {new Date().getFullYear()} English4U. Desenvolvido por Men's Caves.</p>
        </div>
      </footer>
    </div>
  );
}

export default Sobre;
require('dotenv').config();

const app = require('./index');
const port = Number(process.env.PORT || 3000);

if (require.main === module) {
  const server = app.listen(port, () => {
    console.log(`English4U API disponível em http://localhost:${port}`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`A porta ${port} já está em uso.`);
      process.exitCode = 1;
      return;
    }
    console.error('Erro ao iniciar a API:', error.message);
    process.exitCode = 1;
  });
}

require('dotenv').config();
const express = require('express');
const cors    = require('cors');

const filmesRoutes  = require('./routes/filmes');
const generosRoutes = require('./routes/generos');
const authRoutes    = require('./routes/auth');

const app = express();

app.use(cors());
app.use(express.json());

// Rota raiz — apenas para verificar se a API está no ar
app.get('/', (req, res) => {
  res.json({ mensagem: '🎬 API de Filmes funcionando!', versao: '1.0.0' });
});

// Rotas
app.use('/auth',    authRoutes);
app.use('/filmes', filmesRoutes);
app.use('/generos',generosRoutes);

// Tratamento de rota não encontrada
app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' });
});

module.exports = app;
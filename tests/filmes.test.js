require('dotenv').config();
require('../src/database/db'); // garante que o banco existe

const request = require('supertest');
const app     = require('../src/app');

let token = '';
let filmeIdCriado = null;

describe('🔐 Autenticação', () => {
  it('deve registrar um novo usuário', async () => {
    const res = await request(app).post('/auth/register').send({
      nome: 'Teste User', email: 'teste_jest@email.com', senha: 'senha123'
    });
    // 201 = criado, ou 409 = já existe (ambos são aceitáveis nos testes)
    expect([201, 409]).toContain(res.statusCode);
  });

  it('deve fazer login e receber um token', async () => {
    const res = await request(app).post('/auth/login').send({
      email: 'teste_jest@email.com', senha: 'senha123'
    });
    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
    token = res.body.token; // salva para usar nos próximos testes
  });

  it('deve rejeitar login com senha errada', async () => {
    const res = await request(app).post('/auth/login').send({
      email: 'teste_jest@email.com', senha: 'senhaerrada'
    });
    expect(res.statusCode).toBe(401);
  });
});

describe('🎬 Filmes — Leitura', () => {
  it('deve listar filmes com paginação', async () => {
    const res = await request(app).get('/filmes?pagina=1&limite=5');
    expect(res.statusCode).toBe(200);
    expect(res.body.dados.length).toBeLessThanOrEqual(5);
    expect(res.body.paginacao).toBeDefined();
  });

  it('deve filtrar por busca', async () => {
    const res = await request(app).get('/filmes?busca=nolan');
    expect(res.statusCode).toBe(200);
    expect(res.body.dados.length).toBeGreaterThan(0);
  });

  it('deve retornar 404 para filme inexistente', async () => {
    const res = await request(app).get('/filmes/99999');
    expect(res.statusCode).toBe(404);
  });
});

describe('🎬 Filmes — Escrita (precisa de token)', () => {
  it('deve criar um novo filme', async () => {
    const res = await request(app)
      .post('/filmes')
      .set('Authorization', `Bearer ${token}`)
      .send({ titulo: 'Filme Teste Jest', diretor: 'Diretor Teste', ano: 2024, nota: 8.0, genero_id: 1 });
    expect(res.statusCode).toBe(201);
    filmeIdCriado = res.body.id;
  });

  it('deve rejeitar criação sem token', async () => {
    const res = await request(app).post('/filmes')
      .send({ titulo: 'Sem auth', diretor: 'X', ano: 2020, nota: 5, genero_id: 1 });
    expect(res.statusCode).toBe(401);
  });

  it('deve atualizar o filme criado', async () => {
    const res = await request(app)
      .put(`/filmes/${filmeIdCriado}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ nota: 9.5 });
    expect(res.statusCode).toBe(200);
  });

  it('deve deletar o filme criado', async () => {
    const res = await request(app)
      .delete(`/filmes/${filmeIdCriado}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
  });
});

describe('🎭 Gêneros', () => {
  it('deve listar gêneros com contagem de filmes', async () => {
    const res = await request(app).get('/generos');
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
  });
});
# 🎬 API REST de Filmes

API RESTful completa construída com Node.js, Express e SQLite.

## 🚀 Tecnologias
- Node.js + Express
- SQLite (better-sqlite3)
- JWT Authentication
- Jest + Supertest (testes)
- express-validator (validações)

## ⚙️ Instalação

```bash
# 1. Clone o repositório
git clone https://github.com/seu-usuario/api-filmes.git
cd api-filmes

# 2. Instale as dependências
npm install

# 3. Configure o .env
cp .env.example .env
# Edite o JWT_SECRET no arquivo .env

# 4. Inicie o servidor
npm run dev
```

## 📋 Rotas

| Método | Rota                   | Descrição              | Auth |
|--------|------------------------|------------------------|------|
| GET    | /filmes                | Lista filmes           | Não  |
| GET    | /filmes/:id            | Busca por ID           | Não  |
| POST   | /filmes                | Cria filme             | ✅   |
| PUT    | /filmes/:id            | Atualiza filme         | ✅   |
| DELETE | /filmes/:id            | Remove filme           | ✅   |
| GET    | /generos               | Lista gêneros          | Não  |
| GET    | /generos/:id/filmes    | Filmes do gênero       | Não  |
| POST   | /auth/register         | Registra usuário       | Não  |
| POST   | /auth/login            | Login (retorna token)  | Não  |

## 🔍 Filtros disponíveis em GET /filmes
- `busca` — pesquisa por título ou diretor
- `genero_id` — filtra por gênero
- `ano_min`, `ano_max` — filtra por período
- `nota_min` — nota mínima
- `ordenar` — campo (titulo, ano, nota)
- `ordem` — asc ou desc
- `pagina`, `limite` — paginação

## 🧪 Testes
```bash
npm test
```

## 📦 Collection Postman
Importe o arquivo `api-filmes.postman_collection.json` no Postman.

## 🌐 Deploy

API disponível em: https://projeto-apis.onrender.com

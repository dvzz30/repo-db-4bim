// Avaliação Prática de Banco de Dados – StreamFlix
// Curso: Técnico em Tecnologia da Informação – 2º ano do Ensino Médio
// Aluno(a): ______________________________  Turma: __________
// Executar no mongosh. O script cria/popula a coleção, consulta e então atualiza os dados.

// Etapa 1.1 – Seleção do banco de dados
use("streamflix_db");

// Etapa 1.2 – Modelagem e inserção de documentos
// Cada obra possui campos primitivos, um array de gêneros e o subdocumento estatisticas.
db.conteudos.insertMany([
  {
    titulo: "Stranger Things",
    ano: 2016,
    tipo: "Serie",
    generos: ["Ficção Científica", "Terror", "Drama"],
    classificacao: 16,
    disponivel_4k: true,
    estatisticas: { avaliacao_imdb: 8.7, visualizacoes_milhoes: 120 },
    temporadas: 4
  },
  {
    titulo: "Inception",
    ano: 2010,
    tipo: "Filme",
    generos: ["Ação", "Ficção Científica"],
    classificacao: 14,
    disponivel_4k: true,
    estatisticas: { avaliacao_imdb: 8.8, visualizacoes_milhoes: 95 },
    duracao_minutos: 148
  },
  {
    titulo: "Os Vingadores",
    ano: 2012,
    tipo: "Filme",
    generos: ["Ação", "Ficção Científica", "Aventura"],
    classificacao: 12,
    disponivel_4k: true,
    estatisticas: { avaliacao_imdb: 8.0, visualizacoes_milhoes: 110 },
    duracao_minutos: 143
  },
  {
    titulo: "Pantera Negra",
    ano: 2018,
    tipo: "Filme",
    generos: ["Ação", "Aventura", "Ficção Científica"],
    classificacao: 14,
    disponivel_4k: true,
    estatisticas: { avaliacao_imdb: 7.3, visualizacoes_milhoes: 85 },
    duracao_minutos: 134
  },
  {
    titulo: "Vingadores: Ultimato",
    ano: 2019,
    tipo: "Filme",
    generos: ["Ação", "Aventura", "Ficção Científica"],
    classificacao: 12,
    disponivel_4k: true,
    estatisticas: { avaliacao_imdb: 8.4, visualizacoes_milhoes: 150 },
    duracao_minutos: 181
  },
  {
    titulo: "O Oitavo Passageiro",
    ano: 1979,
    tipo: "Filme",
    generos: ["Terror", "Ficção Científica"],
    classificacao: 16,
    disponivel_4k: false,
    estatisticas: { avaliacao_imdb: 8.5, visualizacoes_milhoes: 40 },
    duracao_minutos: 117
  },
  {
    titulo: "Parasita",
    ano: 2019,
    tipo: "Filme",
    generos: ["Drama", "Suspense"],
    classificacao: 16,
    disponivel_4k: true,
    estatisticas: { avaliacao_imdb: 8.5, visualizacoes_milhoes: 72 },
    duracao_minutos: 132
  },
  {
    titulo: "The Last of Us",
    ano: 2023,
    tipo: "Serie",
    generos: ["Drama", "Ação", "Ficção Científica"],
    classificacao: 16,
    disponivel_4k: true,
    estatisticas: { avaliacao_imdb: 8.7, visualizacoes_milhoes: 64 },
    temporadas: 1
  }
]);

// Etapa 2.1 – Filtro simples: todos os filmes
 db.conteudos.find({ tipo: "Filme" });

// Etapa 2.2 – Lançados a partir de 2010 e com avaliação IMDb superior a 8.5
// $gte inclui o ano de 2010; $gt exige nota estritamente maior que 8.5.
db.conteudos.find({
  ano: { $gte: 2010 },
  "estatisticas.avaliacao_imdb": { $gt: 8.5 }
});

// Etapa 2.3 – Conteúdos cujo gênero seja Terror ou Ação
// O operador $in verifica se algum elemento do array generos corresponde a um valor da lista.
db.conteudos.find({ generos: { $in: ["Terror", "Ação"] } });

// Etapa 2.4 – Apenas os títulos com mais de 50 milhões de visualizações
// A projeção exclui o _id e retorna somente titulo.
db.conteudos.find(
  { "estatisticas.visualizacoes_milhoes": { $gt: 50 } },
  { _id: 0, titulo: 1 }
);

// Etapa 3.1 – Atualização com $set: desativar 4K de Inception
db.conteudos.updateOne(
  { titulo: "Inception" },
  { $set: { disponivel_4k: false } }
);

// Etapa 3.2 – Inclusão de gênero com $push
db.conteudos.updateOne(
  { titulo: "Stranger Things" },
  { $push: { generos: "Suspense" } }
);

// Etapa 3.3 – Atualização em lote: marcar todos os documentos como ativos
db.conteudos.updateMany(
  {},
  { $set: { status_plataforma: "Ativo" } }
);

// Etapa 3.4 – Remoção seletiva: excluir obras lançadas antes de 1980
db.conteudos.deleteMany({ ano: { $lt: 1980 } });

// Etapa 4.1 – Relatório por tipo para conteúdos ativos
// Calcula a média das avaliações, soma das visualizações e quantidade de obras.
db.conteudos.aggregate([
  { $match: { status_plataforma: "Ativo" } },
  {
    $group: {
      _id: "$tipo",
      media_avaliacao_imdb: { $avg: "$estatisticas.avaliacao_imdb" },
      total_visualizacoes_milhoes: { $sum: "$estatisticas.visualizacoes_milhoes" },
      quantidade_obras: { $sum: 1 }
    }
  },
  { $sort: { _id: 1 } }
]);

// Etapa 4.2 – Listagem de título e avaliação, da maior para a menor nota
db.conteudos.aggregate([
  {
    $project: {
      _id: 0,
      titulo: 1,
      avaliacao_imdb: "$estatisticas.avaliacao_imdb"
    }
  },
  { $sort: { avaliacao_imdb: -1 } }
]);

// Desafio bônus – Privacidade e LGPD
// 1. Aplicar minimização de dados: armazenar apenas os dados pessoais estritamente necessários;
//    evitar geolocalização precisa e histórico detalhado quando não forem indispensáveis.
// 2. Separar dados sensíveis em coleções com controle de acesso e não os expor em consultas públicas;
//    usar projeções para retornar somente campos necessários e, quando adequado, pseudonimizar identificadores.

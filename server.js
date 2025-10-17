import http from 'http';//importa o módulo http nativo do Node.js
import express from 'express';//importa o Express.js
import dotenv from 'dotenv';//importa o módulo dotenv para carregar variáveis de ambiente .env
import conectarBanco from './database/conexao.js';//importa a função de conexão com o banco de dados

dotenv.config();//carrega as variáveis de ambiente do arquivo .env
const app = express();//cria uma aplicação Express
const PORTA = process.env.PORTA;//define a porta do servidor, usando a variável de ambiente
app.use(express.json());//middleware para retornar JSON no corpo das requisições

app.get('/', (req, res)=> {//define uma rota GET para o endpoint raiz
    res.end('Bem vindo a API de Insetos rs!');//responde com uma mensagem simples
});

//define uma rota GET para o endpoint /produtos (listar produtos cadastrados)
app.get('/insetos', async (req, res) => {
    const conexao = await conectarBanco();//conecta ao banco de dados
    // listar todos os produtos cadastrados no banco de dados
     try {
        const sql = 'SELECT * FROM insetos';// Query SQL para buscar todos os produtos
        const [linhas] = await conexao.execute(sql);// Executa a query
        res.json(linhas); // Retorna array com os produtos
    } catch (error) {
        console.error('Erro na consulta:', error);// Log de erro no console
        res.status(500).json({ erro: error.message });// Resposta de erro ao cliente
    } finally {
        await conexao.end(); // Fecha a conexão
    }
});
//define uma rota POST para o endpoint /produtos (cadastrar novo produto)
app.post('/insetos', async (req, res) => {
    const conexao = await conectarBanco();//conecta ao banco de dados
    const novoInseto = req.body;//pega o corpo da requisição
    try {
        const sql = `INSERT INTO insetos (nome_cientifico, nome_popular, descricao,
         imagem) VALUES (?, ?, ?, ?)`;
        const [resultado] = await conexao.execute(sql, [
            novoInseto.nome_cientifico,
            novoInseto.nome_popular,
            novoInseto.descricao,
            novoInseto.imagem
        ]);
        res.status(201).json({ id: resultado.insertId, ...novoInseto });// Retorna produto
    } catch (error) {
        console.error('Erro na inserção:', error);// Log de erro no console
        res.status(500).json({ erro: error.message });// Resposta de erro ao cliente
    } finally { await conexao.end(); }
});
//define uma rota PUT para o endpoint /produtos/:id (atualizar produto existente)
app.put('/insetos/:id', async (req, res) => {//:id é um parâmetro de rota ex: /produtos/1
    const conexao = await conectarBanco();//conecta ao banco de dados
    const id = req.params.id;//pega o id do produto da URL
    const dados_inseto = req.body;//pega o corpo da requisição
    try {
        const sql = 'UPDATE insetos SET nome_cientifico = ?, nome_popular = ?, descricao = ?, imagem = ? WHERE id = ?';
        const dados = [
            dados_inseto.nome_cientifico,
            dados_inseto.nome_popular,
            dados_inseto.descricao,
            dados_inseto.imagem,
            id
        ];
        const [resultado] = await conexao.execute(sql, dados);// Executa a query
        if (resultado.affectedRows > 0) {
            res.json({ id, ...dados_inseto });// Retorna o produto atualizado
        } else {
            res.status(404).json({ erro: 'Inseto não encontrado' });
        }
    } catch (error) {
        res.status(500).json({ erro: error.message });
    } finally { await conexao.end(); }
});
//define uma rota DELETE para o endpoint /produtos/:id (deletar produto existente)
app.delete('/insetos/:id', async (req, res) => {
    const conexao = await conectarBanco();//conecta ao banco de dados
    // deletar um produto existente no banco de dados
    const id = req.params.id;//pega o id do produto da URL  
    try {
        const sql = 'DELETE FROM insetos WHERE id = ?';
        const [resultado] = await conexao.execute(sql, [id]);// Executa a query
        if (resultado.affectedRows > 0) {
            res.json({ mensagem: 'Inseto deletado com sucesso' });// Retorna mensagem de sucesso
        } else {
            res.status(404).json({ erro: 'Inseto não encontrado' });// Resposta de erro se o produto não for encontrado
        }
    } catch (error) {
        res.status(500).json({ erro: error.message });// Resposta de erro ao cliente
    } finally { await conexao.end(); }
});
//define uma rota GET para o endpoint /produtos (listar um produto específico)
app.get('/insetos/:id', async (req, res) => {
    const conexao = await conectarBanco();//conecta ao banco de dados
    const id = req.params.id;//pega o id do produto da URL
    try {
        const sql = 'SELECT * FROM insetos WHERE id = ?';// Query SQL para buscar um produto específico
        const [linhas] = await conexao.execute(sql, [id]);// Executa a query
        if (linhas.length > 0) {
            res.json(linhas[0]); // Retorna o produto encontrado
        } else {
            res.status(404).json({ erro: 'Inseto não encontrado' });// Retorna 404 se não encontrar
        }
    } catch (error) {
        console.error('Erro na consulta:', error);// Log de erro no console
        res.status(500).json({ erro: error.message });// Resposta de erro ao cliente
    } finally { await conexao.end(); }
});

const server = http.createServer(app);//cria um servidor HTTP usando a aplicação Express
server.listen(PORTA, () => {//faz o servidor ouvir na porta definida
    console.log(`Servidor rodando em http://localhost:${PORTA}`);
});
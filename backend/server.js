const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./db');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'chave_secreta_la_brasserie_2026';

app.use(cors());
app.use(express.json());

// Middleware para proteger rotas privadas
function autenticarToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ erro: 'Acesso negado. Faça login primeiro.' });
    }

    jwt.verify(token, JWT_SECRET, (err, usuario) => {
        if (err) {
            return res.status(403).json({ erro: 'Sessão expirada. Faça login novamente.' });
        }
        req.usuario = usuario;
        next();
    });
}

// --- AUTENTICAÇÃO ---

app.post('/api/register', async (req, res) => {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
        return res.status(400).json({ erro: 'Preencha todos os campos obrigatórios.' });
    }

    try {
        // Verifica se o e-mail já existe
        const [existente] = await db.query('SELECT id FROM usuarios WHERE email = ?', [email]);
        if (existente.length > 0) {
            return res.status(409).json({ erro: 'Este e-mail já está cadastrado.' });
        }

        const senhaHash = await bcrypt.hash(senha, 10);
        await db.query(
            'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)',
            [nome, email, senhaHash]
        );

        res.status(201).json({ mensagem: 'Conta criada com sucesso!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ erro: 'Erro interno ao cadastrar usuário.' });
    }
});

app.post('/api/login', async (req, res) => {
    const { email, senha } = req.body;

    try {
        const [rows] = await db.query('SELECT * FROM usuarios WHERE email = ?', [email]);
        if (rows.length === 0) {
            return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
        }

        const usuario = rows[0];
        const senhaValida = await bcrypt.compare(senha, usuario.senha);

        if (!senhaValida) {
            return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
        }

        const token = jwt.sign(
            { id: usuario.id, nome: usuario.nome, email: usuario.email },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            mensagem: 'Login realizado com sucesso!',
            token,
            usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ erro: 'Erro interno ao realizar login.' });
    }
});

// --- RESERVAS ---

app.post('/api/reservas', autenticarToken, async (req, res) => {
    const { filial, data_reserva, horario, pessoas, observacoes } = req.body;

    if (!filial || !data_reserva || !horario || !pessoas) {
        return res.status(400).json({ erro: 'Preencha todos os dados da reserva.' });
    }

    try {
        await db.query(
            'INSERT INTO reservas (usuario_id, filial, data_reserva, horario, pessoas, observacoes) VALUES (?, ?, ?, ?, ?, ?)',
            [req.usuario.id, filial, data_reserva, horario, pessoas, observacoes || '']
        );
        res.status(201).json({ mensagem: 'Mesa reservada com sucesso!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ erro: 'Erro ao registrar reserva.' });
    }
});

app.get('/api/reservas', autenticarToken, async (req, res) => {
    try {
        const [reservas] = await db.query(
            'SELECT * FROM reservas WHERE usuario_id = ? ORDER BY data_reserva DESC, horario DESC',
            [req.usuario.id]
        );
        res.json(reservas);
    } catch (error) {
        res.status(500).json({ erro: 'Erro ao buscar reservas.' });
    }
});

// --- DELIVERY / PEDIDOS ---

app.post('/api/pedidos', autenticarToken, async (req, res) => {
    const { endereco, numero, bairro, complemento, forma_pagamento, troco_para, itens, total } = req.body;

    if (!endereco || !numero || !bairro || !forma_pagamento || !itens || itens.length === 0) {
        return res.status(400).json({ erro: 'Dados do pedido incompletos ou carrinho vazio.' });
    }

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const [resultadoPedido] = await connection.query(
            `INSERT INTO pedidos (usuario_id, endereco, numero, bairro, complemento, forma_pagamento, troco_para, total)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [req.usuario.id, endereco, numero, bairro, complemento || '', forma_pagamento, troco_para || null, total]
        );

        const pedidoId = resultadoPedido.insertId;

        for (const item of itens) {
            await connection.query(
                'INSERT INTO itens_pedido (pedido_id, prato_nome, quantidade, preco_unitario) VALUES (?, ?, ?, ?)',
                [pedidoId, item.nome, item.quantidade, item.preco]
            );
        }

        await connection.commit();
        res.status(201).json({ mensagem: `Pedido #${pedidoId} confirmado e enviado à cozinha!`, pedidoId });
    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ erro: 'Erro ao processar pedido.' });
    } finally {
        connection.release();
    }
});

app.get('/api/pedidos', autenticarToken, async (req, res) => {
    try {
        const [pedidos] = await db.query(
            'SELECT * FROM pedidos WHERE usuario_id = ? ORDER BY criado_em DESC LIMIT 5',
            [req.usuario.id]
        );
        res.json(pedidos);
    } catch (error) {
        res.status(500).json({ erro: 'Erro ao buscar pedidos.' });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor La Brasserie rodando em http://localhost:${PORT}`);
});
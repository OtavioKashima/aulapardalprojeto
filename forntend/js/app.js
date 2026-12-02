const API_URL = 'http://localhost:3000/api';
const TAXA_ENTREGA = 10.00;

const CARDAPIO = [
    { id: 1, nome: 'Boeuf Bourguignon', categoria: 'Prato Principal', preco: 89.90, desc: 'Nosso carro-chefe cozido ao vinho tinto com purê trufado.' },
    { id: 2, nome: 'Risoto de Camarão', categoria: 'Prato Principal', preco: 78.00, desc: 'Arroz arbóreo cremoso com camarões rosa e limão siciliano.' },
    { id: 3, nome: 'Salmão em Crosta de Ervas', categoria: 'Prato Principal', preco: 82.50, desc: 'Posta grelhada com legumes tostados na manteiga.' },
    { id: 4, nome: 'Filé Mignon ao Molho Poivre', categoria: 'Prato Principal', preco: 86.00, desc: 'Medalhão alto com pimenta verde e batatas rústicas.' },
    { id: 5, nome: 'Bruschetta de Tomate Confit', categoria: 'Entrada', preco: 34.00, desc: 'Pão italiano artesanal, burrata fresca e manjericão.' },
    { id: 6, nome: 'Petit Gâteau Belga', categoria: 'Sobremesa', preco: 32.00, desc: 'Chocolate 70% com sorvete artesanal de baunilha.' }
];

document.addEventListener('DOMContentLoaded', () => {
    // 1. Proteção de Rota (só entra quem fez login)
    const token = localStorage.getItem('token');
    const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');

    if (!token || !usuario) {
        window.location.href = 'index.html';
        return;
    }

    // Exibe nome do usuário e ativa botão Sair
    const userNameEl = document.querySelector('#user-name');
    if (userNameEl) userNameEl.textContent = `Olá, ${usuario.nome.split(' ')[0]}`;

    const btnLogout = document.querySelector('#btn-logout');
    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            localStorage.removeItem('token');
            localStorage.removeItem('usuario');
            window.location.href = 'index.html';
        });
    }

    // Menu mobile
    const menuToggle = document.querySelector('#menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
    }

    // Notificação Toast
    function showToast(message, isError = false) {
        const toast = document.querySelector('#toast');
        const msg = document.querySelector('#toast-message');
        const icon = document.querySelector('#toast-icon');
        if (!toast) return;

        msg.textContent = message;
        toast.classList.toggle('error', isError);
        icon.className = isError ? 'fa-solid fa-circle-xmark' : 'fa-solid fa-circle-check';
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3500);
    }

    const formatBRL = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

    // 2. PÁGINA RESTAURANTE (Abas, Cardápio e Reservas)
    const tabBtns = document.querySelectorAll('.tab-btn');
    if (tabBtns.length > 0) {
        function ativarAba(tabId) {
            tabBtns.forEach(b => b.classList.toggle('active', b.dataset.tab === tabId));
            document.querySelectorAll('.tab-content').forEach(c => {
                c.classList.toggle('active', c.id === tabId);
            });
        }

        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                ativarAba(btn.dataset.tab);
                history.replaceState(null, '', `#${btn.dataset.tab}`);
            });
        });

        // Abre a aba correta se vier pela navbar (#locais, #cardapio, #reservas)
        const checkHash = () => {
            const hash = window.location.hash.replace('#', '');
            if (['locais', 'cardapio', 'reservas'].includes(hash)) ativarAba(hash);
        };
        checkHash();
        window.addEventListener('hashchange', checkHash);

        // Renderiza Cardápio
        const menuCatalog = document.querySelector('#menu-catalog');
        if (menuCatalog) {
            menuCatalog.innerHTML = CARDAPIO.map(prato => `
                <article class="card">
                    <span class="section-tag">${prato.categoria}</span>
                    <h3>${prato.nome}</h3>
                    <p>${prato.desc}</p>
                    <div class="price-row">
                        <span class="price">${formatBRL(prato.preco)}</span>
                        <button class="btn-outline" onclick="adicionarEIrDelivery(${prato.id})">Pedir</button>
                    </div>
                </article>
            `).join('');
        }

        // Formulário de Reserva
        const reservaForm = document.querySelector('#reserva-form');
        if (reservaForm) {
            carregarReservas();
            reservaForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const payload = {
                    filial: document.querySelector('#res-filial').value,
                    data_reserva: document.querySelector('#res-data').value,
                    horario: document.querySelector('#res-horario').value,
                    pessoas: Number(document.querySelector('#res-pessoas').value),
                    observacoes: document.querySelector('#res-obs').value
                };

                try {
                    const res = await fetch(`${API_URL}/reservas`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify(payload)
                    });
                    const data = await res.json();
                    if (!res.ok) return showToast(data.erro, true);

                    showToast(data.mensagem);
                    reservaForm.reset();
                    carregarReservas();
                } catch {
                    showToast('Erro de conexão com o servidor.', true);
                }
            });
        }

        async function carregarReservas() {
            const lista = document.querySelector('#lista-reservas');
            try {
                const res = await fetch(`${API_URL}/reservas`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const reservas = await res.json();
                if (!reservas.length) {
                    lista.innerHTML = '<p class="muted">Você ainda não possui reservas.</p>';
                    return;
                }
                lista.innerHTML = reservas.map(r => `
                    <div class="history-item">
                        <strong>${r.filial}</strong> — ${r.pessoas} pessoa(s)<br>
                        Data: ${new Date(r.data_reserva).toLocaleDateString('pt-BR', { timeZone: 'UTC' })} às ${r.horario.slice(0, 5)}<br>
                        <span class="text-primary">Status: ${r.status}</span>
                    </div>
                `).join('');
            } catch {
                lista.innerHTML = '<p class="muted">Erro ao carregar reservas.</p>';
            }
        }
    }

    // Função global para o botão "Pedir" do Cardápio
    window.adicionarEIrDelivery = (id) => {
        const prato = CARDAPIO.find(p => p.id === id);
        if (!prato) return;
        const carrinho = JSON.parse(localStorage.getItem('carrinho') || '[]');
        const existente = carrinho.find(i => i.id === id);
        if (existente) existente.quantidade += 1;
        else carrinho.push({ ...prato, quantidade: 1 });
        localStorage.setItem('carrinho', JSON.stringify(carrinho));
        window.location.href = 'delivery.html';
    };

    // 3. PÁGINA DELIVERY (Carrinho, Pagamento e Pedidos)
    const deliveryMenu = document.querySelector('#delivery-menu');
    if (deliveryMenu) {
        let carrinho = JSON.parse(localStorage.getItem('carrinho') || '[]');

        deliveryMenu.innerHTML = CARDAPIO.map(prato => `
            <article class="card">
                <span class="section-tag">${prato.categoria}</span>
                <h3>${prato.nome}</h3>
                <p>${prato.desc}</p>
                <div class="price-row">
                    <span class="price">${formatBRL(prato.preco)}</span>
                    <button class="btn-primary" onclick="alterarCarrinho(${prato.id}, 1)">+ Adicionar</button>
                </div>
            </article>
        `).join('');

        window.alterarCarrinho = (id, delta) => {
            const prato = CARDAPIO.find(p => p.id === id);
            const idx = carrinho.findIndex(i => i.id === id);

            if (idx > -1) {
                carrinho[idx].quantidade += delta;
                if (carrinho[idx].quantidade <= 0) carrinho.splice(idx, 1);
            } else if (delta > 0 && prato) {
                carrinho.push({ ...prato, quantidade: 1 });
            }

            localStorage.setItem('carrinho', JSON.stringify(carrinho));
            renderizarCarrinho();
        };

        function renderizarCarrinho() {
            const container = document.querySelector('#cart-items');
            const countEl = document.querySelector('#cart-count');
            const subEl = document.querySelector('#cart-subtotal');
            const totalEl = document.querySelector('#cart-total');

            const totalItens = carrinho.reduce((acc, i) => acc + i.quantidade, 0);
            const subtotal = carrinho.reduce((acc, i) => acc + (i.preco * i.quantidade), 0);
            const total = subtotal > 0 ? subtotal + TAXA_ENTREGA : 0;

            countEl.textContent = totalItens;
            subEl.textContent = formatBRL(subtotal);
            totalEl.textContent = formatBRL(total);

            if (carrinho.length === 0) {
                container.innerHTML = '<p class="muted">Seu carrinho está vazio.</p>';
                return;
            }

            container.innerHTML = carrinho.map(item => `
                <div class="cart-item">
                    <div>
                        <strong>${item.nome}</strong><br>
                        <small>${formatBRL(item.preco)}</small>
                    </div>
                    <div class="qty-controls">
                        <button onclick="alterarCarrinho(${item.id}, -1)">-</button>
                        <span>${item.quantidade}</span>
                        <button onclick="alterarCarrinho(${item.id}, 1)">+</button>
                    </div>
                </div>
            `).join('');
        }

        // Mostrar campo de troco apenas se escolher Dinheiro
        const selectPagamento = document.querySelector('#del-pagamento');
        const campoTroco = document.querySelector('#campo-troco');
        selectPagamento.addEventListener('change', () => {
            campoTroco.classList.toggle('hidden', selectPagamento.value !== 'Dinheiro');
        });

        // Enviar Pedido
        const deliveryForm = document.querySelector('#delivery-form');
        deliveryForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (carrinho.length === 0) {
                showToast('Adicione pelo menos um prato ao carrinho!', true);
                return;
            }

            const subtotal = carrinho.reduce((acc, i) => acc + (i.preco * i.quantidade), 0);
            const payload = {
                endereco: document.querySelector('#del-endereco').value.trim(),
                numero: document.querySelector('#del-numero').value.trim(),
                bairro: document.querySelector('#del-bairro').value.trim(),
                complemento: document.querySelector('#del-complemento').value.trim(),
                forma_pagamento: selectPagamento.value,
                troco_para: selectPagamento.value === 'Dinheiro' ? (Number(document.querySelector('#del-troco').value) || null) : null,
                itens: carrinho,
                total: subtotal + TAXA_ENTREGA
            };

            try {
                const res = await fetch(`${API_URL}/pedidos`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (!res.ok) return showToast(data.erro, true);

                showToast(data.mensagem);
                carrinho = [];
                localStorage.removeItem('carrinho');
                renderizarCarrinho();
                deliveryForm.reset();
                campoTroco.classList.add('hidden');
                carregarPedidos();
            } catch {
                showToast('Erro ao enviar pedido.', true);
            }
        });

        async function carregarPedidos() {
            const lista = document.querySelector('#lista-pedidos');
            try {
                const res = await fetch(`${API_URL}/pedidos`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const pedidos = await res.json();
                if (!pedidos.length) {
                    lista.innerHTML = '<p class="muted">Nenhum pedido realizado ainda.</p>';
                    return;
                }
                lista.innerHTML = pedidos.map(p => `
                    <div class="history-item">
                        <strong>Pedido #${p.id}</strong> — ${formatBRL(Number(p.total))}<br>
                        Entrega: ${p.endereco}, ${p.numero} (${p.bairro})<br>
                        Pagamento: ${p.forma_pagamento} | <span class="text-primary">${p.status}</span>
                    </div>
                `).join('');
            } catch {
                lista.innerHTML = '<p class="muted">Erro ao carregar pedidos.</p>';
            }
        }

        renderizarCarrinho();
        carregarPedidos();
    }
});
const API_URL = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', () => {
    // Mostrar/ocultar senha
    document.querySelectorAll('.toggle-password').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const input = e.currentTarget.previousElementSibling;
            const icon = e.currentTarget.querySelector('i');
            const isPassword = input.type === 'password';
            input.type = isPassword ? 'text' : 'password';
            icon.classList.toggle('fa-eye', !isPassword);
            icon.classList.toggle('fa-eye-slash', isPassword);
        });
    });

    const toast = document.querySelector('#toast');
    const toastMessage = document.querySelector('#toast-message') || toast.querySelector('span');
    const toastIcon = document.querySelector('#toast-icon') || toast.querySelector('i');

    function showToast(message, isError = false) {
        toastMessage.textContent = message;
        toast.classList.toggle('error', isError);
        if (toastIcon) {
            toastIcon.className = isError ? 'fa-solid fa-circle-xmark' : 'fa-solid fa-circle-check';
        }
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3500);
    }

    // LOGIN
    const loginForm = document.querySelector('#login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.querySelector('#email').value.trim();
            const senha = document.querySelector('#password').value;
            const btn = loginForm.querySelector('.btn-login');

            btn.disabled = true;
            btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Entrando...';

            try {
                const res = await fetch(`${API_URL}/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, senha })
                });

                const data = await res.json();

                if (!res.ok) {
                    showToast(data.erro || 'Erro ao fazer login.', true);
                    return;
                }

                localStorage.setItem('token', data.token);
                localStorage.setItem('usuario', JSON.stringify(data.usuario));
                showToast('Acesso liberado! Redirecionando...');

                setTimeout(() => {
                    window.location.href = 'home.html';
                }, 1000);
            } catch (err) {
                showToast('Não foi possível conectar ao servidor.', true);
            } finally {
                btn.disabled = false;
                btn.innerHTML = '<span class="btn-text">Entrar</span>';
            }
        });
    }

    // CADASTRO
    const registerForm = document.querySelector('#register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const nome = document.querySelector('#name').value.trim();
            const email = document.querySelector('#email').value.trim();
            const senha = document.querySelector('#password').value;
            const confirmSenha = document.querySelector('#confirm-password').value;
            const btn = registerForm.querySelector('.btn-login');

            if (senha !== confirmSenha) {
                showToast('As senhas não coincidem!', true);
                return;
            }

            if (senha.length < 6) {
                showToast('A senha deve ter pelo menos 6 caracteres.', true);
                return;
            }

            btn.disabled = true;
            btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Cadastrando...';

            try {
                const res = await fetch(`${API_URL}/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ nome, email, senha })
                });

                const data = await res.json();

                if (!res.ok) {
                    showToast(data.erro || 'Erro ao cadastrar.', true);
                    return;
                }

                showToast('Conta criada com sucesso! Faça seu login.');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
            } catch (err) {
                showToast('Não foi possível conectar ao servidor.', true);
            } finally {
                btn.disabled = false;
                btn.innerHTML = '<span class="btn-text">Cadastrar</span>';
            }
        });
    }
});
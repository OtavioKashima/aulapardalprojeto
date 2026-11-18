document.addEventListener('DOMContentLoaded', () => {
    // 1. Lógica para múltiplos botões de mostrar/ocultar senha
    const toggleButtons = document.querySelectorAll('.toggle-password');
    
    toggleButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const input = e.currentTarget.previousElementSibling;
            const icon = e.currentTarget.querySelector('i');
            
            if (input.getAttribute('type') === 'password') {
                input.setAttribute('type', 'text');
                icon.classList.replace('fa-eye', 'fa-eye-slash');
            } else {
                input.setAttribute('type', 'password');
                icon.classList.replace('fa-eye-slash', 'fa-eye');
            }
        });
    });

    // 2. Elementos globais
    const toast = document.querySelector('#toast');
    const toastMessage = document.querySelector('#toast-message');
    const toastIcon = document.querySelector('#toast-icon');

    function showToast(message, isError = false) {
        toastMessage.textContent = message;
        
        if (isError) {
            toast.classList.add('error');
            toastIcon.classList.replace('fa-circle-check', 'fa-circle-xmark');
        } else {
            toast.classList.remove('error');
            toastIcon.classList.replace('fa-circle-xmark', 'fa-circle-check');
        }

        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }

    // 3. Lógica do Formulário de Login (se estiver na página index.html)
    const loginForm = document.querySelector('#login-form');
    if (loginForm) {
        const btnLogin = loginForm.querySelector('.btn-login');
        
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault(); 
            const originalText = btnLogin.innerHTML;
            btnLogin.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Entrando...';
            btnLogin.disabled = true;

            setTimeout(() => {
                btnLogin.innerHTML = originalText;
                btnLogin.disabled = false;
                showToast('Acesso liberado com sucesso!');
                setTimeout(() => loginForm.reset(), 3000);
            }, 1500);
        });
    }

    // 4. Lógica do Formulário de Cadastro (se estiver na página cadastro.html)
    const registerForm = document.querySelector('#register-form');
    if (registerForm) {
        const btnRegister = registerForm.querySelector('.btn-login');
        const pass1 = document.querySelector('#password');
        const pass2 = document.querySelector('#confirm-password');

        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Validação simples de senha
            if (pass1.value !== pass2.value) {
                showToast('As senhas não coincidem!', true);
                return;
            }

            const originalText = btnRegister.innerHTML;
            btnRegister.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Cadastrando...';
            btnRegister.disabled = true;

            setTimeout(() => {
                btnRegister.innerHTML = originalText;
                btnRegister.disabled = false;
                showToast('Conta criada com sucesso!');
                
                // Redireciona para o login após 2 segundos
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 2000);
            }, 1500);
        });
    }
});
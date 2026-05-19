// frontend/js/redefinir_senha.js

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('form-reset');
    const divMensagem = document.getElementById('mensagem');

    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');

    if (!token) {
        divMensagem.textContent = 'Token de recuperação em falta.';
        divMensagem.className = 'mensagem erro';
        form.style.display = 'none';
        return;
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const senha = document.getElementById('senha').value;
        const confirmar = document.getElementById('confirmar').value;

        if (senha !== confirmar) {
            divMensagem.textContent = 'As senhas não coincidem.';
            divMensagem.className = 'mensagem erro';
            return;
        }

        const dados = { token, senha };

        fetch('http://localhost/gestao_financeira/backend/api/redefinir_senha.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados)
        })
        .then(response => response.json())
        .then(data => {
            divMensagem.textContent = data.mensagem || 'Operação concluída.';
            if (data.mensagem && data.mensagem.toLowerCase().includes('sucesso')) {
                divMensagem.className = 'mensagem sucesso';
                form.reset();
            } else {
                divMensagem.className = 'mensagem erro';
            }
        })
        .catch(error => {
            console.error('Erro ao redefinir senha:', error);
            divMensagem.textContent = 'Erro ao redefinir senha. Tente novamente.';
            divMensagem.className = 'mensagem erro';
        });
    });
});
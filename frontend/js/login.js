document.addEventListener('DOMContentLoaded', function() {
    const formLogin = document.getElementById('form-login');
    const divMensagem = document.getElementById('mensagem');

    formLogin.addEventListener('submit', function(evento) {
        evento.preventDefault();

        const dadosForm = new FormData(formLogin);
        const dados = Object.fromEntries(dadosForm.entries());

        const url = 'http://localhost/gestao_financeira/backend/api/login.php';

        fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(dados)
        })
        .then(response => response.json().then(body => ({ status: response.status, body })))
        .then(({ status, body }) => {
            divMensagem.textContent = body.mensagem || 'Operação concluída.';

            if (status === 200) {
                divMensagem.className = 'mensagem sucesso';
                // Redireciona para o dashboard financeiro
                window.location.href = 'index.html';
            } else {
                divMensagem.className = 'mensagem erro';
            }
        })
        .catch(error => {
            console.error('Erro na requisição:', error);
            divMensagem.textContent = 'Não foi possível conectar ao servidor. Tente novamente mais tarde.';
            divMensagem.className = 'mensagem erro';
        });
    });
});
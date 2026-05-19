document.addEventListener('DOMContentLoaded', function() {
    const formRegisto = document.getElementById('form-registo');
    const divMensagem = document.getElementById('mensagem');

    formRegisto.addEventListener('submit', function(evento) {
        evento.preventDefault();

        const dadosForm = new FormData(formRegisto);
        const dados = Object.fromEntries(dadosForm.entries());

        const url = 'http://localhost/gestao_financeira/backend/api/registar.php';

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

            if (status === 201) {
                divMensagem.className = 'mensagem sucesso';
                formRegisto.reset();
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
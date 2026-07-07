document.addEventListener('DOMContentLoaded', () => {
    // Se já houver sessão activa, vai directo para a página pretendida
    if (Auth.estaAutenticado()) {
        window.location.replace(obterDestinoRedirecionamento());
        return;
    }

    const abaEntrar = document.getElementById('abaEntrar');
    const abaRegistar = document.getElementById('abaRegistar');
    const formularioLogin = document.getElementById('formularioLogin');
    const formularioRegisto = document.getElementById('formularioRegisto');
    const mensagemFeedback = document.getElementById('mensagemFeedback');

    function obterDestinoRedirecionamento() {
        const parametros = new URLSearchParams(window.location.search);
        const destino = parametros.get('redirecionar');
        // Só permite redireccionar para páginas internas conhecidas (evita open redirect)
        const paginasPermitidas = ['index.html', 'calculadora.html'];
        return paginasPermitidas.includes(destino) ? destino : 'index.html';
    }

    function mostrarMensagem(texto, tipo) {
        mensagemFeedback.textContent = texto;
        mensagemFeedback.className = `mensagem ${tipo}`;
        mensagemFeedback.hidden = false;
    }

    function ocultarMensagem() {
        mensagemFeedback.hidden = true;
    }

    function alternarAba(mostrarLogin) {
        ocultarMensagem();
        formularioLogin.hidden = !mostrarLogin;
        formularioRegisto.hidden = mostrarLogin;
        abaEntrar.classList.toggle('ativa', mostrarLogin);
        abaRegistar.classList.toggle('ativa', !mostrarLogin);
        abaEntrar.setAttribute('aria-selected', String(mostrarLogin));
        abaRegistar.setAttribute('aria-selected', String(!mostrarLogin));
    }

    abaEntrar.addEventListener('click', () => alternarAba(true));
    abaRegistar.addEventListener('click', () => alternarAba(false));

    // Mostrar/ocultar senha
    document.querySelectorAll('.alternar-senha').forEach(botao => {
        botao.addEventListener('click', () => {
            const input = document.getElementById(botao.dataset.alvo);
            const icone = botao.querySelector('i');
            const visivel = input.type === 'text';
            input.type = visivel ? 'password' : 'text';
            icone.classList.toggle('fa-eye', visivel);
            icone.classList.toggle('fa-eye-slash', !visivel);
        });
    });

    // Submissão do login
    formularioLogin.addEventListener('submit', (evento) => {
        evento.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const senha = document.getElementById('loginSenha').value;

        const resultado = Auth.login(email, senha);
        if (!resultado.sucesso) {
            mostrarMensagem(resultado.mensagem, 'erro');
            return;
        }

        mostrarMensagem(resultado.mensagem, 'sucesso');
        setTimeout(() => {
            window.location.replace(obterDestinoRedirecionamento());
        }, 400);
    });

    // Submissão do registo
    formularioRegisto.addEventListener('submit', (evento) => {
        evento.preventDefault();
        const nome = document.getElementById('registoNome').value;
        const email = document.getElementById('registoEmail').value;
        const senha = document.getElementById('registoSenha').value;
        const confirmarSenha = document.getElementById('registoConfirmarSenha').value;

        if (senha !== confirmarSenha) {
            mostrarMensagem('As senhas não coincidem.', 'erro');
            return;
        }

        const resultado = Auth.registar(nome, email, senha);
        if (!resultado.sucesso) {
            mostrarMensagem(resultado.mensagem, 'erro');
            return;
        }

        // Após criar a conta, autentica automaticamente
        Auth.login(email, senha);
        mostrarMensagem('Conta criada! A entrar...', 'sucesso');
        setTimeout(() => {
            window.location.replace(obterDestinoRedirecionamento());
        }, 500);
    });
});

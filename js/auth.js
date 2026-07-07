/**
 * auth.js
 * Sistema simples de autenticação baseado em localStorage.
 *
 * IMPORTANTE (limitação conhecida):
 * Este mecanismo é 100% client-side, ideal para um site estático/demo.
 * As "senhas" ficam guardadas no localStorage do navegador do próprio
 * utilizador (não são enviadas a nenhum servidor). Não é um sistema de
 * autenticação seguro para dados sensíveis reais — para produção, o
 * recomendável é substituir por um backend com hashing (bcrypt) e
 * sessões/JWT no servidor.
 */

const AUTH_CHAVE_UTILIZADORES = 'financasAngola_utilizadores';
const AUTH_CHAVE_SESSAO = 'financasAngola_sessao';

/* ---------- Utilitários internos ---------- */

function auth_obterUtilizadores() {
    try {
        const dados = localStorage.getItem(AUTH_CHAVE_UTILIZADORES);
        return dados ? JSON.parse(dados) : [];
    } catch (erro) {
        console.error('Erro ao ler utilizadores do localStorage:', erro);
        return [];
    }
}

function auth_guardarUtilizadores(utilizadores) {
    localStorage.setItem(AUTH_CHAVE_UTILIZADORES, JSON.stringify(utilizadores));
}

// Hash simples (não criptográfico) apenas para não guardar a senha em texto puro.
// Não substitui um hashing seguro do lado do servidor.
function auth_hashSimples(texto) {
    let hash = 0;
    for (let i = 0; i < texto.length; i++) {
        hash = (hash << 5) - hash + texto.charCodeAt(i);
        hash |= 0;
    }
    return hash.toString(16);
}

function auth_emailValido(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* ---------- API pública ---------- */

const Auth = {
    /**
     * Regista um novo utilizador.
     * Retorna { sucesso: bool, mensagem: string }
     */
    registar(nome, email, senha) {
        nome = (nome || '').trim();
        email = (email || '').trim().toLowerCase();

        if (!nome || !email || !senha) {
            return { sucesso: false, mensagem: 'Preencha todos os campos.' };
        }
        if (!auth_emailValido(email)) {
            return { sucesso: false, mensagem: 'Introduza um e-mail válido.' };
        }
        if (senha.length < 6) {
            return { sucesso: false, mensagem: 'A senha deve ter pelo menos 6 caracteres.' };
        }

        const utilizadores = auth_obterUtilizadores();
        if (utilizadores.some(u => u.email === email)) {
            return { sucesso: false, mensagem: 'Já existe uma conta com este e-mail.' };
        }

        utilizadores.push({
            nome,
            email,
            senhaHash: auth_hashSimples(senha),
            criadoEm: new Date().toISOString()
        });
        auth_guardarUtilizadores(utilizadores);

        return { sucesso: true, mensagem: 'Conta criada com sucesso!' };
    },

    /**
     * Autentica um utilizador existente.
     * Retorna { sucesso: bool, mensagem: string }
     */
    login(email, senha, manterSessao) {
        email = (email || '').trim().toLowerCase();
        const utilizadores = auth_obterUtilizadores();
        const utilizador = utilizadores.find(u => u.email === email);

        if (!utilizador || utilizador.senhaHash !== auth_hashSimples(senha || '')) {
            return { sucesso: false, mensagem: 'E-mail ou senha incorrectos.' };
        }

        const sessao = {
            nome: utilizador.nome,
            email: utilizador.email,
            entradaEm: new Date().toISOString()
        };

        // "manterSessao" decide apenas onde a sessão fica guardada;
        // em ambos os casos os dados persistem no localStorage do dispositivo.
        localStorage.setItem(AUTH_CHAVE_SESSAO, JSON.stringify(sessao));

        return { sucesso: true, mensagem: 'Sessão iniciada com sucesso!' };
    },

    /** Termina a sessão actual. */
    sair() {
        localStorage.removeItem(AUTH_CHAVE_SESSAO);
    },

    /** Retorna os dados da sessão activa, ou null se não houver ninguém autenticado. */
    utilizadorActual() {
        try {
            const dados = localStorage.getItem(AUTH_CHAVE_SESSAO);
            return dados ? JSON.parse(dados) : null;
        } catch (erro) {
            return null;
        }
    },

    estaAutenticado() {
        return Auth.utilizadorActual() !== null;
    },

    /**
     * Protege uma página: se não houver sessão activa, redirecciona para o login.
     * Deve ser chamado o mais cedo possível nas páginas protegidas.
     */
    exigirAutenticacao() {
        if (!Auth.estaAutenticado()) {
            const destino = encodeURIComponent(window.location.pathname.split('/').pop() || 'index.html');
            window.location.replace(`login.html?redirecionar=${destino}`);
        }
    }
};

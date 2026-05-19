// frontend/js/lang.js

const translations = {
    pt: {
        'brand.subtitle': 'Gestão Financeira Pessoal',

        'login.title': 'Entrar',
        'login.subtitle': 'Aceda ao seu painel financeiro e acompanhe as suas contas e movimentos.',
        'login.email': 'Email',
        'login.password': 'Senha',
        'login.button': 'Entrar',
        'login.noAccount': 'Ainda não tem conta?',
        'login.registerLink': 'Criar conta',

        'forgot.link': 'Esqueceu-se da senha?',
        'forgot.title': 'Recuperar senha',
        'forgot.subtitle': 'Introduza o seu email para receber um link de redefinição de senha.',
        'forgot.emailLabel': 'Email',
        'forgot.button': 'Enviar link de recuperação',

        'reset.title': 'Definir nova senha',
        'reset.subtitle': 'Introduza uma nova senha para a sua conta.',
        'reset.password': 'Nova senha',
        'reset.confirmPassword': 'Confirmar senha',
        'reset.button': 'Guardar nova senha',

        'register.title': 'Criar conta',
        'register.subtitle': 'Organize as suas finanças, contas e movimentos num único lugar.',
        'register.username': 'Nome de Utilizador',
        'register.email': 'Email',
        'register.password': 'Senha',
        'register.button': 'Registar',
        'register.haveAccount': 'Já tem conta?',
        'register.loginLink': 'Entrar',

        'dash.brandSubtitle': 'Painel Financeiro Pessoal',
        'dash.balanceTitle': 'Saldo agregado',
        'dash.balanceSub': 'Soma dos saldos iniciais de todas as suas contas.',
        'dash.exchangeTitle': 'Taxa de câmbio',
        'dash.exchangeDesc': 'Conversão aproximada da sua moeda base para USD, usando uma API de câmbio externa.',
        'dash.accountsTitle': 'Minhas Contas',
        'dash.movementsTitle': 'Movimentos',
        'dash.movementsExport': 'Exportar CSV',

        'nav.admin': 'Admin',

        'admin.title': 'Área de Administração',
        'admin.subtitle': 'Gerir os utilizadores do sistema.',
        'admin.table.id': 'ID',
        'admin.table.name': 'Nome',
        'admin.table.email': 'Email',
        'admin.table.type': 'Tipo',
        'admin.table.actions': 'Ações'
    },

    en: {
        'brand.subtitle': 'Personal Finance Management',

        'login.title': 'Sign in',
        'login.subtitle': 'Access your financial dashboard and track your accounts and transactions.',
        'login.email': 'Email',
        'login.password': 'Password',
        'login.button': 'Sign in',
        'login.noAccount': 'Don\'t have an account yet?',
        'login.registerLink': 'Create account',

        'forgot.link': 'Forgot your password?',
        'forgot.title': 'Reset password',
        'forgot.subtitle': 'Enter your email to receive a password reset link.',
        'forgot.emailLabel': 'Email',
        'forgot.button': 'Send recovery link',

        'reset.title': 'Set new password',
        'reset.subtitle': 'Enter a new password for your account.',
        'reset.password': 'New password',
        'reset.confirmPassword': 'Confirm password',
        'reset.button': 'Save new password',

        'register.title': 'Create account',
        'register.subtitle': 'Organise your finances, accounts and transactions in one place.',
        'register.username': 'Username',
        'register.email': 'Email',
        'register.password': 'Password',
        'register.button': 'Register',
        'register.haveAccount': 'Already have an account?',
        'register.loginLink': 'Sign in',

        'dash.brandSubtitle': 'Personal Financial Dashboard',
        'dash.balanceTitle': 'Aggregated balance',
        'dash.balanceSub': 'Sum of the opening balances of all your accounts.',
        'dash.exchangeTitle': 'Exchange rate',
        'dash.exchangeDesc': 'Approximate conversion from your base currency to USD, using an external FX API.',
        'dash.accountsTitle': 'My Accounts',
        'dash.movementsTitle': 'Transactions',
        'dash.movementsExport': 'Export CSV',

        'nav.admin': 'Admin',

        'admin.title': 'Admin Area',
        'admin.subtitle': 'Manage system users.',
        'admin.table.id': 'ID',
        'admin.table.name': 'Name',
        'admin.table.email': 'Email',
        'admin.table.type': 'Type',
        'admin.table.actions': 'Actions'
    }
};

function applyLanguage(lang) {
    const dict = translations[lang] || translations['pt'];

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (dict[key]) el.textContent = dict[key];
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (dict[key]) el.setAttribute('placeholder', dict[key]);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const select = document.getElementById('lang-select');
    const defaultLang = 'pt';
    const savedLang = localStorage.getItem('lang') || defaultLang;

    applyLanguage(savedLang);

    if (select) {
        select.value = savedLang;
        select.addEventListener('change', () => {
            const newLang = select.value;
            localStorage.setItem('lang', newLang);
            applyLanguage(newLang);
        });
    }
});
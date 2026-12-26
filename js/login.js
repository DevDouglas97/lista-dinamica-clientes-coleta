document.addEventListener('DOMContentLoaded', () => {
  const btnLogin = document.getElementById('btnLogin');
  const msg = document.getElementById('message');
  const savedEmail = localStorage.getItem('savedEmail');
  // Remove senhas gravadas por versões anteriores; a sessão já mantém o login.
  localStorage.removeItem('savedPassword');
  if (savedEmail) document.getElementById('email').value = savedEmail;
  if (window.MODO_DEMO) {
    const aviso = document.getElementById('demoNotice');
    if (aviso) aviso.hidden = false;
  }

  btnLogin.addEventListener('click', async () => {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    if (!email || !password) {
      msg.textContent = 'Preencha email e senha.';
      return;
    }

    try {
      const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
      if (error) {
        msg.textContent = 'Erro: ' + error.message;
        return;
      }
      msg.textContent = 'Login efetuado com sucesso.';
      localStorage.setItem('savedEmail', email);
      setTimeout(() => { window.location.href = 'rotas.html'; }, 800);
    } catch (e) {
      msg.textContent = 'Erro inesperado.';
    }
  });
});

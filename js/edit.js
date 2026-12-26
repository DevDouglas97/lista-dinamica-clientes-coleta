document.addEventListener('DOMContentLoaded', async () => {
  const coletaIdField = document.getElementById('coletaId');
  const motoristaField = document.getElementById('motorista');
  const empresaField = document.getElementById('empresa');
  const enderecoField = document.getElementById('endereco');
  const btnSalvar = document.getElementById('btnSalvar');
  const btnExcluir = document.getElementById('btnExcluir');
  const status = document.getElementById('status');

  const getQueryParam = (name) => {
    const params = new URLSearchParams(window.location.search);
    return params.get(name);
  };

  const setStatus = (message, color = '#4caf50') => {
    status.innerHTML = `<span style="color: ${color};">${message}</span>`;
  };

  const itemId = getQueryParam('id');
  if (!itemId) {
    setStatus('ID da coleta não foi informado na URL.', '#f44336');
    btnSalvar.disabled = true;
    btnExcluir.disabled = true;
    return;
  }

  const loadColeta = async () => {
    try {
      const { data, error } = await supabaseClient
        .from(SUPABASE_CONFIG.table)
        .select('*')
        .eq('id', itemId)
        .single();

      if (error) throw error;
      if (!data) {
        setStatus('Coleta não encontrada.', '#f44336');
        btnSalvar.disabled = true;
        btnExcluir.disabled = true;
        return;
      }

      coletaIdField.value = data.id;
      motoristaField.value = data.motorista || 'motorista1';
      empresaField.value = data.empresa || '';
      enderecoField.value = data.endereco || '';
    } catch (err) {
      setStatus(`Erro ao carregar coleta: ${err.message}`, '#f44336');
      btnSalvar.disabled = true;
      btnExcluir.disabled = true;
    }
  };

  btnSalvar.addEventListener('click', async () => {
    const motorista = motoristaField.value;
    const empresa = empresaField.value.trim();
    const endereco = enderecoField.value.trim();

    if (!empresa || !endereco) {
      return alert('Por favor, preencha o nome da empresa e o endereço.');
    }

    try {
      setStatus('Salvando alterações...', '#f9a825');
      const { error } = await supabaseClient
        .from(SUPABASE_CONFIG.table)
        .update({ empresa, endereco, motorista })
        .eq('id', itemId);

      if (error) throw error;
      setStatus('Coleta atualizada com sucesso.', '#4caf50');
    } catch (err) {
      setStatus(`Erro ao atualizar: ${err.message}`, '#f44336');
    }
  });

  btnExcluir.addEventListener('click', async () => {
    if (!confirm('Tem certeza que deseja excluir esta coleta?')) return;

    try {
      setStatus('Excluindo coleta...', '#f9a825');
      const { error } = await supabaseClient
        .from(SUPABASE_CONFIG.table)
        .delete()
        .eq('id', itemId);

      if (error) throw error;
      setStatus('Coleta excluída com sucesso. Atualize a lista de rotas.', '#4caf50');
      btnSalvar.disabled = true;
      btnExcluir.disabled = true;
    } catch (err) {
      setStatus(`Erro ao excluir: ${err.message}`, '#f44336');
    }
  });

  await loadColeta();
});

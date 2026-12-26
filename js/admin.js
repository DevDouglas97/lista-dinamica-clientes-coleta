document.addEventListener('DOMContentLoaded', () => {
  const btnSalvar = document.getElementById('btnSalvar');
  const status = document.getElementById('status');
  const motorista = document.getElementById('motorista');
  const dados = document.getElementById('dados');

  const escapeHtml = (value) => {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  btnSalvar.addEventListener('click', async () => {
    const motoristaVal = motorista.value;
    const dadosVal = dados.value.trim();
    if (!dadosVal) return alert('Por favor, insira os dados da coleta.');

    try {
      status.innerHTML = '<span style="color: #f9a825;">Salvando...</span>';

      // Próximo ID pelo prefixo do motorista (m1- = Motorista 1, m2- = Motorista 2)
      const prefix = motoristaVal === 'motorista1' ? 'm1-' : 'm2-';
      const { data: existingItems, error: queryError } = await supabaseClient
        .from(SUPABASE_CONFIG.table)
        .select('id')
        .like('id', `${prefix}%`);

      if (queryError) throw queryError;

      let maxNum = 0;
      if (existingItems && existingItems.length > 0) {
        existingItems.forEach(item => {
          const match = item.id.match(new RegExp(`^${prefix}(\\d+)$`));
          if (match) maxNum = Math.max(maxNum, parseInt(match[1], 10));
        });
      }

      const nextId = prefix + (maxNum + 1);
      const partsData = dadosVal.split('—').map(p => p.trim());
      const empresa = partsData[0] || dadosVal;
      const endereco = partsData[1] || '';

      // Insert into Supabase
      const { data, error } = await supabaseClient
        .from(SUPABASE_CONFIG.table)
        .insert([{
          id: nextId,
          empresa: empresa,
          endereco: endereco,
          motorista: motoristaVal
        }]);

      if (error) throw error;

      status.innerHTML = `<span style="color: #4caf50;">Sucesso! Item ${nextId} adicionado.</span>`;
      dados.value = '';
    } catch (err) {
      status.innerHTML = `<span style="color: #f44336;">Erro: ${err.message}</span>`;
    }
  });
});

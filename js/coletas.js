// js/coletas.js — coletas do dia (histórico por motorista e data)
let motoristaAtual = 'motorista1';
let dataAtual = new Date().toISOString().slice(0, 10);
let editandoId = null;

document.addEventListener('DOMContentLoaded', async () => {
  await carregarSugestoes();
  document.getElementById('dataFilter').value = dataAtual;
  await carregarColetas();

  document.getElementById('dataFilter').addEventListener('change', async (e) => {
    dataAtual = e.target.value;
    await carregarColetas();
  });

  document.querySelectorAll('.tab-button').forEach(btn => {
    btn.addEventListener('click', async () => {
      document.querySelectorAll('.tab-button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      motoristaAtual = btn.dataset.motorista;
      await carregarColetas();
    });
  });

  document.getElementById('btnNovaColeta').onclick = () => {
    editandoId = null;
    document.getElementById('modalTitle').innerText = 'Nova Coleta';
    document.getElementById('modalMotorista').value = motoristaAtual;
    document.getElementById('modalEmpresa').value = '';
    document.getElementById('modalEndereco').value = '';
    document.getElementById('modalQuantidade').value = 1;
    document.getElementById('modalData').value = dataAtual;
    document.getElementById('coletaModal').style.display = 'flex';
  };

  document.getElementById('btnCancelModal').onclick = () => {
    document.getElementById('coletaModal').style.display = 'none';
  };

  document.getElementById('btnSaveColeta').onclick = async () => {
    const motorista = document.getElementById('modalMotorista').value;
    const empresa = document.getElementById('modalEmpresa').value.trim();
    const endereco = document.getElementById('modalEndereco').value.trim();
    const quantidade = parseInt(document.getElementById('modalQuantidade').value);
    const data_coleta = document.getElementById('modalData').value;

    if (!empresa) return alert('Informe a empresa/cliente');
    if (isNaN(quantidade) || quantidade < 1) return alert('Quantidade inválida');
    if (!data_coleta) return alert('Selecione a data');

    const dados = { motorista, empresa, endereco, quantidade, data_coleta };
    let resultado;
    if (editandoId === null) {
      resultado = await supabaseClient.from('historico_coletas').insert([dados]);
    } else {
      resultado = await supabaseClient.from('historico_coletas').update(dados).eq('id', editandoId);
    }
    if (resultado.error) alert('Erro: ' + resultado.error.message);
    else alert(editandoId ? 'Atualizado!' : 'Adicionado!');
    document.getElementById('coletaModal').style.display = 'none';
    await carregarSugestoes();
    await carregarColetas();
  };
});

async function carregarSugestoes() {
  const { data } = await supabaseClient.from('coletas').select('empresa');
  if (data) {
    const empresas = [...new Set(data.map(i => i.empresa))];
    let datalist = document.getElementById('listaEmpresas');
    if (!datalist) {
      datalist = document.createElement('datalist');
      datalist.id = 'listaEmpresas';
      document.body.appendChild(datalist);
    }
    datalist.innerHTML = empresas.map(e => `<option value="${escapeHtml(e)}">`).join('');
    document.getElementById('modalEmpresa').setAttribute('list', 'listaEmpresas');
  }
}

async function carregarColetas() {
  const container = document.getElementById('coletasList');
  container.innerHTML = '<div class="empty-message">Carregando...</div>';
  const { data, error } = await supabaseClient
    .from('historico_coletas')
    .select('*')
    .eq('motorista', motoristaAtual)
    .eq('data_coleta', dataAtual)
    .order('id', { ascending: false });
  if (error) {
    container.innerHTML = `<div class="empty-message">Erro: ${error.message}</div>`;
    return;
  }
  if (!data.length) {
    container.innerHTML = '<div class="empty-message">Nenhuma coleta nesta data.</div>';
    return;
  }
  container.innerHTML = '';
  data.forEach(c => {
    const div = document.createElement('div');
    div.className = 'coleta-item';
    div.innerHTML = `
      <div class="coleta-info">
        <div class="coleta-empresa">🏢 ${escapeHtml(c.empresa)}</div>
        ${c.endereco ? `<div class="coleta-endereco">📍 ${escapeHtml(c.endereco)}</div>` : ''}
        <div class="coleta-qtd">📦 Quantidade: ${c.quantidade} pacote(s)</div>
      </div>
      <div class="coleta-actions">
        <button class="edit-btn" data-id="${c.id}" data-emp="${escapeHtml(c.empresa)}" data-end="${escapeHtml(c.endereco || '')}" data-qtd="${c.quantidade}" data-data="${c.data_coleta}" data-mot="${c.motorista}">✏️ Editar</button>
        <button class="delete-btn" data-id="${c.id}">🗑️ Excluir</button>
      </div>
    `;
    container.appendChild(div);
  });
  document.querySelectorAll('.edit-btn').forEach(btn => {
    btn.onclick = () => {
      editandoId = btn.dataset.id;
      document.getElementById('modalTitle').innerText = 'Editar Coleta';
      document.getElementById('modalMotorista').value = btn.dataset.mot;
      document.getElementById('modalEmpresa').value = btn.dataset.emp;
      document.getElementById('modalEndereco').value = btn.dataset.end;
      document.getElementById('modalQuantidade').value = btn.dataset.qtd;
      document.getElementById('modalData').value = btn.dataset.data;
      document.getElementById('coletaModal').style.display = 'flex';
    };
  });
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.onclick = async () => {
      if (confirm('Excluir esta coleta?')) {
        const { error } = await supabaseClient.from('historico_coletas').delete().eq('id', btn.dataset.id);
        if (error) alert('Erro: ' + error.message);
        else {
          alert('Removido');
          await carregarColetas();
          await carregarSugestoes();
        }
      }
    };
  });
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}
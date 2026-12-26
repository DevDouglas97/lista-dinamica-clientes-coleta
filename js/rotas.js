document.addEventListener('DOMContentLoaded', async () => {
  const tabs = document.querySelectorAll('.tab-button');
  const contents = document.querySelectorAll('.tab-content');

  // Tab switching
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      contents.forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(tab.dataset.tab).classList.add('active');
    });
  });

  // Carrega os clientes (Supabase real ou modo demonstração)
  async function loadColetas() {
    try {
      const { data, error } = await supabaseClient
        .from(SUPABASE_CONFIG.table)
        .select('*')
        .order('id', { ascending: true });

      if (error) throw error;

      // Group by motorista
      const motorista1 = data.filter(item => item.motorista === 'motorista1');
      const motorista2 = data.filter(item => item.motorista === 'motorista2');

      renderMotoristaList('lista-motorista1', motorista1);
      renderMotoristaList('lista-motorista2', motorista2);

      transformarBotoesDeCopia();
    } catch (err) {
      console.error('Erro ao carregar coletas:', err);
      document.querySelector('.tab-content').innerHTML = `<p style="color:#f44336;">Erro ao carregar dados: ${err.message}</p>`;
    }
  }

  function renderMotoristaList(listId, items) {
    const listContainer = document.getElementById(listId);
    if (!listContainer) return;

    listContainer.innerHTML = '';

    items.forEach(item => {
      const div = document.createElement('div');
      div.className = 'coleta-item';

      const label = document.createElement('label');
      label.htmlFor = item.id;
      label.textContent = `${item.empresa} — ${item.endereco}`;

      const input = document.createElement('input');
      input.type = 'checkbox';
      input.id = item.id;

      div.appendChild(input);
      div.appendChild(label);
      listContainer.appendChild(div);
    });
  }

  function transformarBotoesDeCopia() {
    const itens = document.querySelectorAll('.coleta-item');

    itens.forEach(item => {
      const checkbox = item.querySelector('input[type="checkbox"]');
      const label = item.querySelector('label');
      const texto = label ? label.textContent.trim() : '';
      const itemId = checkbox ? checkbox.id : null;

      if (checkbox) checkbox.remove();
      if (label) label.remove();

      const textWrapper = document.createElement('div');
      textWrapper.className = 'coleta-text';
      textWrapper.textContent = texto;

      const actionGroup = document.createElement('div');
      actionGroup.className = 'coleta-actions';

      const copyButton = document.createElement('button');
      copyButton.className = 'copy-button';
      copyButton.type = 'button';
      copyButton.textContent = 'Copiar';
      copyButton.setAttribute('aria-label', 'Copiar endereço da coleta');
      copyButton.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(texto);
          copyButton.textContent = 'Copiado!';
          setTimeout(() => { copyButton.textContent = 'Copiar'; }, 1300);
        } catch (err) {
          copyButton.textContent = 'Erro';
          setTimeout(() => { copyButton.textContent = 'Copiar'; }, 1300);
        }
      });
      actionGroup.appendChild(copyButton);

      if (itemId) {
        const editLink = document.createElement('a');
        editLink.className = 'edit-button';
        editLink.href = `edit.html?id=${encodeURIComponent(itemId)}`;
        editLink.textContent = 'Editar';
        actionGroup.appendChild(editLink);
      }

      item.innerHTML = '';
      item.appendChild(textWrapper);
      item.appendChild(actionGroup);
    });
  }

  function filtrarColetas() {
    const input = document.getElementById('searchInput').value.toLowerCase();
    const itens = document.querySelectorAll('.coleta-item');

    itens.forEach(item => {
      const texto = item.querySelector('.coleta-text').textContent.toLowerCase();
      item.style.display = texto.includes(input) ? '' : 'none';
    });
  }

  document.getElementById('searchInput')?.addEventListener('input', filtrarColetas);

  // Load data on page load
  await loadColetas();
});

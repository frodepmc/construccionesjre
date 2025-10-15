(function () {
  const sections = document.querySelectorAll('.section');
  const navLinks = document.querySelectorAll('.nav-link');

  function activateSection(id) {
    sections.forEach(function (section) {
      section.classList.toggle('active', section.id === id);
    });
    navLinks.forEach(function (link) {
      link.classList.toggle('active', link.dataset.section === id);
    });
  }

  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      activateSection(link.dataset.section);
    });
  });

  const form = document.getElementById('invoice-form');
  const preview = document.getElementById('preview-container');
  const itemsBody = document.getElementById('items-body');
  const historyList = document.getElementById('history-list');
  const historyFilter = document.getElementById('history-filter');
  const retentionFlag = document.getElementById('retention-flag');
  const retentionRateInput = document.getElementById('retention-rate');
  const surchargeRateInput = document.getElementById('surcharge-rate');

  const metricLastNumber = document.getElementById('metric-last-number');
  const metricLastStatus = document.getElementById('metric-last-status');
  const metricLastTotal = document.getElementById('metric-last-total');
  const metricLastDate = document.getElementById('metric-last-date');
  const metricHistoryCount = document.getElementById('metric-history-count');
  const metricHistoryCaption = document.getElementById('metric-history-caption');

  const autosaveSelect = document.getElementById('pref-autosave');
  const numberFormatSelect = document.getElementById('pref-number-format');
  const defaultCurrencySelect = document.getElementById('pref-default-currency');
  const prefixInput = document.getElementById('pref-prefix');
  const sequenceInput = document.getElementById('pref-sequence');

  const buttons = {
    preview: document.querySelector('[data-action="preview"]'),
    save: document.querySelector('[data-action="save-local"]'),
    newDocument: document.querySelector('[data-action="new-document"]'),
    print: document.querySelector('[data-action="print"]'),
    exportPdf: document.querySelector('[data-action="export-pdf"]'),
    addItem: document.querySelector('[data-action="add-item"]'),
    copyHtml: document.querySelector('[data-action="copy-html"]'),
    clearHistory: document.querySelector('[data-action="clear-history"]'),
    resetPrefs: document.querySelector('[data-action="reset-prefs"]')
  };

  const HISTORY_KEY = 'jr_invoice_history';
  const DRAFT_KEY = 'jr_invoice_draft';
  const PREF_KEY = 'jr_invoice_prefs';

  const statusLabels = {
    borrador: 'Borrador',
    emitida: 'Emitida',
    pagada: 'Pagada',
    cancelada: 'Anulada'
  };

  let history = [];
  let draftLoaded = false;
  let preferences = {
    autosave: 'on',
    numberFormat: 'es-ES',
    defaultCurrency: 'EUR',
    prefix: 'P-',
    sequence: 1
  };

  function formatCurrency(value, currency, locale) {
    const safeCurrency = currency || 'EUR';
    const safeLocale = locale || preferences.numberFormat || 'es-ES';
    return new Intl.NumberFormat(safeLocale, {
      style: 'currency',
      currency: safeCurrency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value || 0);
  }

  function formatNumber(value, locale) {
    const safeLocale = locale || preferences.numberFormat || 'es-ES';
    return new Intl.NumberFormat(safeLocale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value || 0);
  }

  function formatDate(value) {
    if (!value) return 'Sin fecha';
    try {
      return new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(value));
    } catch (error) {
      return value;
    }
  }

  function formatDateTime(value) {
    if (!value) return 'Sin fecha';
    try {
      return new Intl.DateTimeFormat('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).format(new Date(value));
    } catch (error) {
      return value;
    }
  }

  function sanitizeFilename(value) {
    return (value || 'documento-construcciones-jr')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\-]+/g, '-');
  }

  function escapeHTML(value) {
    return (value || '').replace(/[&<>"']/g, function (match) {
      const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
      return map[match];
    });
  }

  function statusClass(status) {
    return `badge-status badge-status--${status}`;
  }

  function statusLabel(status) {
    return statusLabels[status] || 'Sin estado';
  }

  function persistPreferences() {
    localStorage.setItem(PREF_KEY, JSON.stringify(preferences));
  }

  function loadPreferences() {
    try {
      const stored = JSON.parse(localStorage.getItem(PREF_KEY) || '{}');
      preferences = Object.assign({}, preferences, stored);
    } catch (error) {
      console.warn('No se pudieron cargar las preferencias', error);
    }

    if (autosaveSelect) autosaveSelect.value = preferences.autosave;
    if (numberFormatSelect) numberFormatSelect.value = preferences.numberFormat;
    if (defaultCurrencySelect) defaultCurrencySelect.value = preferences.defaultCurrency;
    if (prefixInput) prefixInput.value = preferences.prefix;
    if (sequenceInput) sequenceInput.value = preferences.sequence;
  }

  function persistHistory() {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }

  function loadHistory() {
    try {
      history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      if (!Array.isArray(history)) history = [];
    } catch (error) {
      history = [];
    }
  }

  function saveDraft(data) {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
    } catch (error) {
      console.warn('No se pudo guardar el borrador', error);
    }
  }

  function loadDraft() {
    try {
      const stored = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
      if (stored && typeof stored === 'object') {
        applyDataToForm(stored);
        draftLoaded = true;
      }
    } catch (error) {
      console.warn('No se pudo cargar el borrador', error);
    }
  }

  function clearDraft() {
    localStorage.removeItem(DRAFT_KEY);
  }

  function formatDocumentNumber(data) {
    const series = (data.series || '').trim();
    const number = (data.number || '').trim();
    if (series && number) return `${series}${number}`;
    if (number) return number;
    if (series) return series;
    return 'Sin numerar';
  }

  function getSuggestedNumber() {
    const prefix = (preferences.prefix || '').trim();
    const sequence = String(preferences.sequence || 1).padStart(3, '0');
    return `${prefix}${sequence}`;
  }

  function incrementSequence() {
    preferences.sequence = (preferences.sequence || 1) + 1;
    if (sequenceInput) sequenceInput.value = preferences.sequence;
    persistPreferences();
  }

  function resetRetentionState() {
    if (!retentionFlag || !retentionRateInput) return;
    if (retentionFlag.value === 'no') {
      retentionRateInput.value = 0;
      retentionRateInput.disabled = true;
    } else {
      retentionRateInput.disabled = false;
    }
  }

  function recalcTotals() {
    if (!itemsBody) return null;
    const rows = Array.from(itemsBody.querySelectorAll('tr'));
    const locale = numberFormatSelect?.value || preferences.numberFormat || 'es-ES';
    const currency = document.getElementById('currency')?.value || preferences.defaultCurrency || 'EUR';
    let base = 0;

    rows.forEach(function (row) {
      const inputs = row.querySelectorAll('input');
      if (inputs.length < 5) return;
      const quantity = parseFloat(inputs[1].value) || 0;
      const unitPrice = parseFloat(inputs[2].value) || 0;
      const discount = parseFloat(inputs[3].value) || 0;
      const line = quantity * unitPrice * (1 - discount / 100);
      const totalCell = row.querySelector('.col-total');
      if (totalCell) {
        totalCell.textContent = formatCurrency(line, currency, locale);
      }
      base += line;
    });

    const taxRate = parseFloat(document.getElementById('tax-rate')?.value) || 0;
    const retentionRate = parseFloat(document.getElementById('retention-rate')?.value) || 0;
    const surchargeRate = parseFloat(document.getElementById('surcharge-rate')?.value) || 0;

    const tax = base * taxRate / 100;
    const retention = base * retentionRate / 100;
    const surcharge = base * surchargeRate / 100;
    const total = base + tax + surcharge - retention;

    const baseAmount = document.getElementById('base-amount');
    const taxAmount = document.getElementById('tax-amount');
    const retentionAmount = document.getElementById('retention-amount');
    const surchargeAmount = document.getElementById('surcharge-amount');
    const grandTotal = document.getElementById('grand-total');

    if (baseAmount) baseAmount.textContent = formatCurrency(base, currency, locale);
    if (taxAmount) taxAmount.textContent = formatCurrency(tax, currency, locale);
    if (retentionAmount) retentionAmount.textContent = formatCurrency(retention, currency, locale);
    if (surchargeAmount) surchargeAmount.textContent = formatCurrency(surcharge, currency, locale);
    if (grandTotal) grandTotal.textContent = formatCurrency(total, currency, locale);

    return { base, tax, retention, surcharge, total, currency, locale };
  }

  function buildDocumentData() {
    const totals = recalcTotals() || { base: 0, tax: 0, retention: 0, surcharge: 0, total: 0, currency: 'EUR', locale: 'es-ES' };
    const data = {
      type: document.getElementById('doc-type')?.value || 'presupuesto',
      status: document.getElementById('doc-status')?.value || 'borrador',
      series: document.getElementById('doc-series')?.value || '',
      number: document.getElementById('doc-number')?.value || '',
      issueDate: document.getElementById('issue-date')?.value || '',
      dueDate: document.getElementById('due-date')?.value || '',
      currency: document.getElementById('currency')?.value || preferences.defaultCurrency || 'EUR',
      taxRate: parseFloat(document.getElementById('tax-rate')?.value) || 0,
      retentionRate: parseFloat(document.getElementById('retention-rate')?.value) || 0,
      surchargeRate: parseFloat(document.getElementById('surcharge-rate')?.value) || 0,
      company: {
        name: document.getElementById('company-name')?.value || '',
        taxId: document.getElementById('company-tax')?.value || '',
        address: document.getElementById('company-address')?.value || '',
        contact: document.getElementById('company-contact')?.value || ''
      },
      client: {
        name: document.getElementById('client-name')?.value || '',
        taxId: document.getElementById('client-tax')?.value || '',
        address: document.getElementById('client-address')?.value || '',
        contact: document.getElementById('client-contact')?.value || ''
      },
      internalReference: document.getElementById('internal-reference')?.value || '',
      notes: document.getElementById('project-notes')?.value || '',
      terms: document.getElementById('payment-terms')?.value || '',
      footer: document.getElementById('footer-notes')?.value || '',
      items: [],
      totals
    };

    itemsBody?.querySelectorAll('tr').forEach(function (row) {
      const fields = row.querySelectorAll('input');
      if (fields.length < 5) return;
      data.items.push({
        concept: fields[0].value,
        unit: fields[1].value,
        quantity: parseFloat(fields[2].value) || 0,
        price: parseFloat(fields[3].value) || 0,
        discount: parseFloat(fields[4].value) || 0
      });
    });

    return data;
  }

  function applyDataToForm(data) {
    document.getElementById('doc-type').value = data.type || 'presupuesto';
    document.getElementById('doc-status').value = data.status || 'borrador';
    document.getElementById('doc-number').value = data.number || '';
    document.getElementById('doc-series').value = data.series || '';
    document.getElementById('issue-date').value = data.issueDate || '';
    document.getElementById('due-date').value = data.dueDate || '';
    document.getElementById('currency').value = data.currency || preferences.defaultCurrency || 'EUR';

    if (typeof data.taxRate === 'number') document.getElementById('tax-rate').value = data.taxRate;
    if (typeof data.retentionRate === 'number') document.getElementById('retention-rate').value = data.retentionRate;
    if (typeof data.surchargeRate === 'number') document.getElementById('surcharge-rate').value = data.surchargeRate;

    retentionFlag.value = data.retentionRate > 0 ? 'si' : 'no';
    resetRetentionState();

    document.getElementById('company-name').value = data.company?.name || '';
    document.getElementById('company-tax').value = data.company?.taxId || '';
    document.getElementById('company-address').value = data.company?.address || '';
    document.getElementById('company-contact').value = data.company?.contact || '';

    document.getElementById('client-name').value = data.client?.name || '';
    document.getElementById('client-tax').value = data.client?.taxId || '';
    document.getElementById('client-address').value = data.client?.address || '';
    document.getElementById('client-contact').value = data.client?.contact || '';

    document.getElementById('internal-reference').value = data.internalReference || '';
    document.getElementById('project-notes').value = data.notes || '';
    document.getElementById('payment-terms').value = data.terms || '';
    document.getElementById('footer-notes').value = data.footer || '';

    itemsBody.innerHTML = '';
    if (Array.isArray(data.items) && data.items.length) {
      data.items.forEach(function (item) {
        addItemRow(item);
      });
    } else {
      addItemRow();
    }

    recalcTotals();
  }

  function addItemRow(item) {
    const defaults = Object.assign({
      concept: '',
      unit: 'ud',
      quantity: 1,
      price: 0,
      discount: 0
    }, item || {});

    const row = document.createElement('tr');
    row.innerHTML = [
      `<td><input type="text" value="${escapeHTML(defaults.concept)}"></td>`,
      `<td><input type="text" value="${escapeHTML(defaults.unit)}"></td>`,
      `<td><input type="number" min="0" step="0.01" value="${defaults.quantity}"></td>`,
      `<td><input type="number" min="0" step="0.01" value="${defaults.price}"></td>`,
      `<td><input type="number" min="0" step="0.01" value="${defaults.discount}"></td>`,
      `<td class="col-total">${formatCurrency(0)}</td>`,
      `<td class="actions"><button type="button" class="btn-icon" data-action="remove">✕</button></td>`
    ].join('');

    itemsBody.appendChild(row);
    attachRowEvents(row);
    recalcTotals();
  }

  function attachRowEvents(row) {
    row.querySelectorAll('input').forEach(function (input, index) {
      input.addEventListener('input', function () {
        if (index === 2 || index === 3 || index === 4) {
          recalcTotals();
        }
        maybeAutosave();
      });
    });

    const removeBtn = row.querySelector('[data-action="remove"]');
    if (removeBtn) {
      removeBtn.addEventListener('click', function () {
        if (itemsBody.rows.length > 1) {
          row.remove();
          recalcTotals();
          maybeAutosave();
        }
      });
    }
  }

  function renderPreview(scrollIntoView) {
    const data = buildDocumentData();
    const totals = data.totals;
    const locale = totals.locale || preferences.numberFormat || 'es-ES';
    const currency = totals.currency || preferences.defaultCurrency || 'EUR';
    const documentNumber = formatDocumentNumber(data);
    const status = data.status || 'borrador';
    const statusBadge = `<span class="${statusClass(status)}">${statusLabel(status)}</span>`;
    const issueDate = data.issueDate ? formatDate(data.issueDate) : '—';
    const dueDate = data.dueDate ? formatDate(data.dueDate) : '—';
    const seriesLine = data.series ? `<p><strong>Serie:</strong> ${escapeHTML(data.series)}</p>` : '';
    const referenceLine = data.internalReference ? `<p><strong>Referencia interna:</strong> ${escapeHTML(data.internalReference)}</p>` : '';

    const rows = data.items.length
      ? data.items.map(function (item) {
        const lineValue = item.quantity * item.price * (1 - item.discount / 100);
        return `<tr>
          <td>${escapeHTML(item.concept)}</td>
          <td>${escapeHTML(item.unit)}</td>
          <td>${formatNumber(item.quantity, locale)}</td>
          <td>${formatCurrency(item.price, currency, locale)}</td>
          <td>${formatNumber(item.discount, locale)}%</td>
          <td>${formatCurrency(lineValue, currency, locale)}</td>
        </tr>`;
      }).join('')
      : '<tr><td colspan="6">Añade partidas para generar el detalle económico.</td></tr>';

    const surchargeRow = totals.surcharge > 0
      ? `<p><span>Recargo equivalencia (${data.surchargeRate}%)</span><strong>${formatCurrency(totals.surcharge, currency, locale)}</strong></p>`
      : '';

    const retentionRow = totals.retention > 0
      ? `<p><span>Retención (${data.retentionRate}%)</span><strong>${formatCurrency(totals.retention, currency, locale)}</strong></p>`
      : '';

    const termsBlock = data.terms
      ? `<section class="doc-section">
          <h3>Condiciones de pago</h3>
          <p>${escapeHTML(data.terms).replace(/\n/g, '<br>')}</p>
        </section>`
      : '';

    const footerBlock = data.footer
      ? `<section class="doc-section">
          <h3>Observaciones</h3>
          <p>${escapeHTML(data.footer).replace(/\n/g, '<br>')}</p>
        </section>`
      : '';

    const clientBlock = data.client.name || data.client.taxId || data.client.address || data.client.contact
      ? `<section class="doc-section">
          <h3>Cliente</h3>
          <p><strong>${escapeHTML(data.client.name || '-')}</strong></p>
          <p>${escapeHTML(data.client.taxId || '')}</p>
          <p>${escapeHTML(data.client.address || '')}</p>
          <p>${escapeHTML(data.client.contact || '')}</p>
        </section>`
      : '';

    const notesBlock = data.notes
      ? `<section class="doc-section">
          <h3>Descripción del proyecto</h3>
          <p>${escapeHTML(data.notes).replace(/\n/g, '<br>')}</p>
        </section>`
      : '';

    preview.innerHTML = `
      <div class="doc">
        <header class="doc-header">
          <div>
            <h1>${data.type === 'factura' ? 'Factura' : data.type === 'proforma' ? 'Factura proforma' : 'Presupuesto'}</h1>
            <p><strong>Nº:</strong> ${escapeHTML(documentNumber)}</p>
            ${seriesLine}
            <p><strong>Fecha:</strong> ${issueDate}</p>
            <p><strong>Vencimiento:</strong> ${dueDate}</p>
            ${referenceLine}
          </div>
          <div class="doc-company">
            ${statusBadge}
            <h2>${escapeHTML(data.company.name || 'CONSTRUCCIONES Y REFORMAS JR')}</h2>
            <p>${escapeHTML(data.company.taxId || '')}</p>
            <p>${escapeHTML(data.company.address || '')}</p>
            <p>${escapeHTML(data.company.contact || '')}</p>
          </div>
        </header>
        ${clientBlock}
        ${notesBlock}
        <section class="doc-section">
          <h3>Partidas</h3>
          <table class="doc-table">
            <thead>
              <tr>
                <th>Concepto</th>
                <th>Unidad</th>
                <th>Cantidad</th>
                <th>P. Unitario</th>
                <th>Dto.</th>
                <th>Importe</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
        </section>
        <section class="doc-section doc-totals">
          <div>
            <p><span>Base imponible</span><strong>${formatCurrency(totals.base, currency, locale)}</strong></p>
            <p><span>IVA (${data.taxRate}%)</span><strong>${formatCurrency(totals.tax, currency, locale)}</strong></p>
            ${surchargeRow}
            ${retentionRow}
            <p class="doc-total"><span>Total</span><strong>${formatCurrency(totals.total, currency, locale)}</strong></p>
          </div>
        </section>
        ${termsBlock}
        ${footerBlock}
      </div>
    `;

    if (scrollIntoView) {
      preview.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    return data;
  }

  function renderHistory() {
    if (!historyList) return;

    const filter = historyFilter?.value || 'all';
    let filtered = history.slice();
    if (filter !== 'all') {
      filtered = filtered.filter(function (entry) {
        return entry.status === filter;
      });
    }

    historyList.innerHTML = '';

    if (!filtered.length) {
      const empty = document.createElement('li');
      empty.className = 'history-empty';
      empty.textContent = 'No hay documentos guardados para este filtro.';
      historyList.appendChild(empty);
      return;
    }

    filtered.forEach(function (entry) {
      const li = document.createElement('li');
      li.className = 'history-entry';
      li.dataset.id = entry.id;
      li.innerHTML = `
        <header>
          <strong>${escapeHTML(entry.displayNumber || 'Sin numerar')}</strong>
          <span class="${statusClass(entry.status || 'borrador')}">${statusLabel(entry.status)}</span>
        </header>
        <div class="history-meta">
          <span>${escapeHTML(entry.client?.name || 'Sin cliente')}</span>
          <span>${formatCurrency(entry.totals?.total || 0, entry.totals?.currency || preferences.defaultCurrency, entry.totals?.locale)}</span>
          <span>${formatDate(entry.issueDate)}</span>
        </div>
        <footer>
          <span>Guardado: ${formatDateTime(entry.savedAt)}</span>
          <div class="history-actions-row">
            <button type="button" class="btn btn-secondary" data-action="load-history">Abrir</button>
            <button type="button" class="btn btn-secondary" data-action="delete-history">Eliminar</button>
          </div>
        </footer>
      `;
      historyList.appendChild(li);
    });
  }

  function updateOverview() {
    if (!metricLastNumber) return;
    if (history.length === 0) {
      metricLastNumber.textContent = draftLoaded ? 'Borrador' : '—';
      metricLastStatus.textContent = draftLoaded ? 'Borrador (no guardado)' : 'Sin datos';
      metricLastStatus.className = 'badge-status badge-status--borrador';
      metricLastTotal.textContent = '—';
      metricLastDate.textContent = draftLoaded ? 'Borrador recuperado' : 'Sin historial';
      metricHistoryCount.textContent = '0';
      metricHistoryCaption.textContent = 'Aún no has guardado ningún documento.';
      return;
    }

    const last = history[0];
    metricLastNumber.textContent = last.displayNumber || 'Sin numerar';
    metricLastStatus.textContent = statusLabel(last.status);
    metricLastStatus.className = statusClass(last.status);
    metricLastTotal.textContent = formatCurrency(last.totals?.total || 0, last.totals?.currency || preferences.defaultCurrency, last.totals?.locale);
    metricLastDate.textContent = `Actualizado ${formatDateTime(last.savedAt)}`;
    metricHistoryCount.textContent = String(history.length);
    metricHistoryCaption.textContent = history.length === 1
      ? '1 documento guardado en local.'
      : `${history.length} documentos guardados en local.`;
  }

  function maybeAutosave() {
    if (preferences.autosave !== 'on') return;
    const data = buildDocumentData();
    saveDraft(data);
  }

  function handleSave() {
    const data = buildDocumentData();
    data.savedAt = new Date().toISOString();
    data.id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `doc-${Date.now()}`;
    data.displayNumber = formatDocumentNumber(data);
    history.unshift(data);
    persistHistory();
    renderHistory();
    updateOverview();
    saveDraft(data);
    incrementSequence();
    suggestNextNumber();
    showTemporaryMessage(buttons.save, 'Guardado');
  }

  function showTemporaryMessage(button, message) {
    if (!button) return;
    const original = button.textContent;
    button.textContent = message;
    button.disabled = true;
    setTimeout(function () {
      button.textContent = original;
      button.disabled = false;
    }, 1600);
  }

  function suggestNextNumber(force) {
    const docNumberInput = document.getElementById('doc-number');
    if (!docNumberInput) return;
    if (force || !docNumberInput.value.trim()) {
      docNumberInput.value = getSuggestedNumber();
    }
  }

  function startNewDocument() {
    const today = new Date().toISOString().slice(0, 10);
    form.reset();
    document.getElementById('doc-type').value = 'presupuesto';
    document.getElementById('doc-status').value = 'borrador';
    document.getElementById('doc-series').value = '';
    document.getElementById('issue-date').value = today;
    document.getElementById('due-date').value = '';
    document.getElementById('currency').value = preferences.defaultCurrency || 'EUR';
    document.getElementById('tax-rate').value = 21;
    document.getElementById('retention-rate').value = 0;
    document.getElementById('surcharge-rate').value = 0;
    retentionFlag.value = 'no';
    resetRetentionState();
    suggestNextNumber(true);
    itemsBody.innerHTML = '';
    addItemRow({
      concept: 'Demoliciones controladas',
      unit: 'm²',
      quantity: 20,
      price: 35,
      discount: 0
    });
    document.getElementById('payment-terms').value = 'Pago 50% antes de iniciar, 25% a mitad de obra y 25% al finalizar. Oferta válida 30 días.';
    document.getElementById('footer-notes').value = '';
    document.getElementById('internal-reference').value = '';
    clearDraft();
    preview.innerHTML = '<p>Rellena el formulario y pulsa “Previsualizar” para generar el documento.</p>';
    recalcTotals();
  }

  function deleteHistoryEntry(id) {
    history = history.filter(function (entry) {
      return entry.id !== id;
    });
    persistHistory();
    renderHistory();
    updateOverview();
  }

  function loadHistoryEntry(id) {
    const entry = history.find(function (item) { return item.id === id; });
    if (!entry) return;
    applyDataToForm(entry);
    renderPreview(true);
    saveDraft(entry);
    activateSection('invoicing');
  }

  function clearHistory() {
    if (!history.length) return;
    const confirmClear = window.confirm('Se eliminarán todos los documentos guardados en este navegador. ¿Deseas continuar?');
    if (!confirmClear) return;
    history = [];
    persistHistory();
    renderHistory();
    updateOverview();
  }

  function handleHistoryClick(event) {
    const action = event.target.dataset.action;
    if (!action) return;
    const entry = event.target.closest('li[data-id]');
    if (!entry) return;
    const id = entry.dataset.id;
    if (action === 'load-history') {
      loadHistoryEntry(id);
    }
    if (action === 'delete-history') {
      const confirmDelete = window.confirm('¿Eliminar este documento guardado?');
      if (confirmDelete) {
        deleteHistoryEntry(id);
      }
    }
  }

  function handlePreferencesChange() {
    preferences.autosave = autosaveSelect?.value || 'on';
    preferences.numberFormat = numberFormatSelect?.value || 'es-ES';
    preferences.defaultCurrency = defaultCurrencySelect?.value || 'EUR';
    preferences.prefix = prefixInput?.value || '';
    preferences.sequence = parseInt(sequenceInput?.value || '1', 10) || 1;
    persistPreferences();
    suggestNextNumber();
    recalcTotals();
    maybeAutosave();
  }

  function resetPreferences() {
    preferences = {
      autosave: 'on',
      numberFormat: 'es-ES',
      defaultCurrency: 'EUR',
      prefix: 'P-',
      sequence: 1
    };
    loadPreferences();
    persistPreferences();
    suggestNextNumber(true);
    recalcTotals();
    showTemporaryMessage(buttons.resetPrefs, 'Restablecidas');
  }

  function copyPreviewHtml() {
    if (!preview) return;
    navigator.clipboard.writeText(preview.innerHTML).then(function () {
      showTemporaryMessage(buttons.copyHtml, 'Copiado');
    }).catch(function () {
      showTemporaryMessage(buttons.copyHtml, 'Error');
    });
  }

  function triggerPrintFlow(mode) {
    const data = renderPreview(false) || buildDocumentData();
    const markup = preview.innerHTML.trim();
    if (!markup) return;

    const fileTitle = sanitizeFilename(formatDocumentNumber(data) || data.type || 'documento');
    const printableStyles = `
      *{box-sizing:border-box;}
      body{margin:0;padding:0;background:#fff;color:#111;font-family:'Source Sans 3','Segoe UI',sans-serif;}
      h1,h2,h3{font-family:'Manrope','Segoe UI',sans-serif;margin:0;}
      p{margin:0 0 0.35rem;}
      @page{size:A4;margin:0;}
      .doc{width:100%;max-width:210mm;margin:0 auto;padding:18mm 20mm;font-size:11pt;color:#111;}
      .doc-header{display:flex;justify-content:space-between;gap:1.5rem;border-bottom:2px solid #1F3B63;padding-bottom:1rem;margin-bottom:1.5rem;}
      .doc-header h1{font-size:1.6rem;color:#1F3B63;margin-bottom:0.35rem;}
      .doc-header h2{font-size:1.05rem;color:#1F3B63;margin:0.6rem 0 0.35rem;}
      .doc-company{text-align:right;display:grid;gap:0.4rem;}
      .doc-status{display:inline-flex;align-items:center;justify-content:center;padding:0.25rem 0.8rem;border-radius:999px;font-size:0.75rem;letter-spacing:0.05em;text-transform:uppercase;font-weight:600;}
      .doc-status--borrador{background:rgba(31,59,99,0.15);color:#1F3B63;}
      .doc-status--emitida{background:rgba(39,174,96,0.18);color:#1f7c52;}
      .doc-status--pagada{background:rgba(76,175,80,0.18);color:#2f7d34;}
      .doc-status--cancelada{background:rgba(231,76,60,0.18);color:#a33428;}
      .doc-section{margin-bottom:1.6rem;}
      .doc-section h3{font-size:1.05rem;margin-bottom:0.6rem;color:#1F3B63;}
      .doc-table{width:100%;border-collapse:collapse;font-size:10.5pt;}
      .doc-table th,.doc-table td{border:1px solid #D3D8E1;padding:0.5rem 0.55rem;text-align:left;vertical-align:top;}
      .doc-table thead{background:#F5F6F8;}
      .doc-totals div{display:grid;gap:0.45rem;margin-left:auto;max-width:240px;}
      .doc-totals span{color:#555;font-weight:500;}
      .doc-total strong{font-size:1.2rem;}
      .doc-section:last-of-type{margin-bottom:0;}
      @media print {.doc-section{page-break-inside:avoid;} .doc-table{page-break-inside:auto;}}
    `;

    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.position = 'fixed';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.clipPath = 'inset(50%)';
    iframe.style.clip = 'rect(0 0 0 0)';
    iframe.style.left = '-9999px';

    const exportHtml = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${fileTitle}${mode === 'pdf' ? '.pdf' : ''}</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;700&family=Source+Sans+3:wght@400;500;600&display=swap"><style>${printableStyles}</style></head><body>${markup}</body></html>`;

    iframe.onload = function () {
      const frameWindow = iframe.contentWindow;
      if (!frameWindow) return;
      const cleanup = function () {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      };
      frameWindow.focus();
      frameWindow.print();
      frameWindow.onafterprint = cleanup;
      setTimeout(cleanup, 2000);
    };

    iframe.srcdoc = exportHtml;
    document.body.appendChild(iframe);
  }

  function handleAutosaveToggle() {
    preferences.autosave = autosaveSelect?.value || 'on';
    persistPreferences();
  }

  function initEvents() {
    if (buttons.preview) {
      buttons.preview.addEventListener('click', function () {
        renderPreview(true);
        showTemporaryMessage(buttons.preview, 'Actualizado');
      });
    }

    if (buttons.save) {
      buttons.save.addEventListener('click', function () {
        handleSave();
      });
    }

    if (buttons.newDocument) {
      buttons.newDocument.addEventListener('click', function () {
        startNewDocument();
      });
    }

    if (buttons.print) {
      buttons.print.addEventListener('click', function () {
        triggerPrintFlow('print');
      });
    }

    if (buttons.exportPdf) {
      buttons.exportPdf.addEventListener('click', function () {
        triggerPrintFlow('pdf');
      });
    }

    if (buttons.addItem) {
      buttons.addItem.addEventListener('click', function () {
        addItemRow({
          concept: '',
          unit: 'ud',
          quantity: 1,
          price: 0,
          discount: 0
        });
        maybeAutosave();
      });
    }

    if (buttons.copyHtml) {
      buttons.copyHtml.addEventListener('click', copyPreviewHtml);
    }

    if (buttons.clearHistory) {
      buttons.clearHistory.addEventListener('click', clearHistory);
    }

    if (buttons.resetPrefs) {
      buttons.resetPrefs.addEventListener('click', resetPreferences);
    }

    if (historyList) {
      historyList.addEventListener('click', handleHistoryClick);
    }

    if (historyFilter) {
      historyFilter.addEventListener('change', renderHistory);
    }

    if (autosaveSelect) {
      autosaveSelect.addEventListener('change', function () {
        handleAutosaveToggle();
        handlePreferencesChange();
      });
    }

    if (numberFormatSelect) numberFormatSelect.addEventListener('change', handlePreferencesChange);
    if (defaultCurrencySelect) defaultCurrencySelect.addEventListener('change', handlePreferencesChange);
    if (prefixInput) prefixInput.addEventListener('input', handlePreferencesChange);
    if (sequenceInput) sequenceInput.addEventListener('input', handlePreferencesChange);

    if (retentionFlag) {
      retentionFlag.addEventListener('change', function () {
        resetRetentionState();
        maybeAutosave();
      });
    }

    if (retentionRateInput) {
      retentionRateInput.addEventListener('input', function () {
        recalcTotals();
        maybeAutosave();
      });
    }

    if (surchargeRateInput) {
      surchargeRateInput.addEventListener('input', function () {
        recalcTotals();
        maybeAutosave();
      });
    }

    form.addEventListener('input', function (event) {
      const target = event.target;
      if (target && target.matches('input, textarea, select')) {
        maybeAutosave();
      }
    });

    form.addEventListener('change', function (event) {
      const target = event.target;
      if (target && target.matches('input, textarea, select')) {
        recalcTotals();
        maybeAutosave();
      }
    });
  }

  // Inicialización
  (function init() {
    loadPreferences();
    loadHistory();
    resetRetentionState();
    Array.from(itemsBody.querySelectorAll('tr')).forEach(attachRowEvents);
    suggestNextNumber();
    loadDraft();
    if (!draftLoaded) {
      startNewDocument();
    } else {
      recalcTotals();
      renderPreview(false);
    }
    renderHistory();
    updateOverview();
    initEvents();
  }());
})();

const elements = {
  cipherList: document.querySelector('#cipher-list'),
  keyFields: document.querySelector('#key-fields'),
  visualization: document.querySelector('#visualization'),
  message: document.querySelector('#message-input'),
  fileInput: document.querySelector('#file-input'),
  messageError: document.querySelector('#message-error'),
  fileInfo: document.querySelector('#file-info'),
  encrypt: document.querySelector('#encrypt-button'),
  decrypt: document.querySelector('#decrypt-button'),
  output: document.querySelector('#output'),
  outputStatus: document.querySelector('#output-status'),
  stepsToggle: document.querySelector('#steps-toggle'),
  stepsPanel: document.querySelector('#algorithm-steps-panel'),
  stepsStatus: document.querySelector('#steps-status'),
  algorithmSteps: document.querySelector('#algorithm-steps'),
  resultCard: document.querySelector('#result-card'),
  copy: document.querySelector('#copy-button'),
  download: document.querySelector('#download-button'),
  theme: document.querySelector('#theme-toggle'),
};
let previousPlayfairSquare = '';

export function renderCipherCards(ciphers, selectedId, onSelect) {
  elements.cipherList.replaceChildren();

  for (const cipher of ciphers) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'cipher-card';
    button.setAttribute('aria-pressed', String(cipher.id === selectedId));
    button.dataset.cipherId = cipher.id;

    const name = document.createElement('span');
    name.className = 'cipher-name';
    name.textContent = cipher.label;
    const description = document.createElement('span');
    description.className = 'cipher-description';
    description.textContent = cipher.alphabet === 256
      ? 'Bekerja pada byte UTF-8'
      : 'Mengolah huruf A–Z';
    button.append(name, description);
    button.addEventListener('click', () => onSelect(cipher.id));
    elements.cipherList.append(button);
  }
}

export function renderKeyFields(cipher, value = {}) {
  elements.keyFields.replaceChildren();

  if (cipher.id === 'hill') {
    renderHillFields(value);
    return;
  }

  const grid = document.createElement('div');
  grid.className = 'field-grid';
  for (const definition of cipher.keyFields) {
    const field = document.createElement('div');
    field.className = 'field';
    const label = document.createElement('label');
    label.htmlFor = `key-${definition.name}`;
    label.textContent = definition.label;
    const input = document.createElement('input');
    input.id = `key-${definition.name}`;
    input.dataset.keyField = definition.name;
    input.type = definition.type === 'number' ? 'number' : 'text';
    input.value = value[definition.name] ?? (definition.name === 'a' ? '5' : '');
    if (input.type === 'number') {
      input.min = definition.name === 'a' ? '1' : '0';
      input.max = '25';
      input.step = '1';
    }
    const error = createErrorElement(definition.name);
    input.setAttribute('aria-describedby', error.id);
    field.append(label, input, error);
    grid.append(field);
  }
  elements.keyFields.append(grid);
}

function renderHillFields(value) {
  const sizeField = document.createElement('div');
  sizeField.className = 'field';
  const label = document.createElement('label');
  label.htmlFor = 'key-n';
  label.textContent = 'Ukuran matriks';
  const select = document.createElement('select');
  select.id = 'key-n';
  select.dataset.keyField = 'n';
  for (const size of [2, 3]) {
    const option = document.createElement('option');
    option.value = String(size);
    option.textContent = `${size}×${size}`;
    select.append(option);
  }
  select.value = String(value.n ?? 2);
  sizeField.append(label, select);

  const matrixField = document.createElement('div');
  matrixField.className = 'field matrix-field';
  const matrixLabel = document.createElement('p');
  matrixLabel.id = 'matrix-label';
  matrixLabel.className = 'field-label';
  matrixLabel.textContent = 'Matriks kunci';
  const matrix = value.sel ?? [[1, 0], [0, 1]];
  const matrixInputs = document.createElement('div');
  matrixInputs.className = 'matrix-fields';
  matrixInputs.setAttribute('role', 'group');
  matrixInputs.setAttribute('aria-labelledby', 'matrix-label');

  for (let row = 0; row < Number(select.value); row += 1) {
    const rowElement = document.createElement('div');
    rowElement.className = 'matrix-row';
    for (let column = 0; column < Number(select.value); column += 1) {
      const input = document.createElement('input');
      input.className = 'matrix-cell';
      input.type = 'number';
      input.min = '0';
      input.max = '25';
      input.step = '1';
      input.value = String(matrix[row]?.[column] ?? (row === column ? 1 : 0));
      input.dataset.matrixRow = String(row);
      input.dataset.matrixColumn = String(column);
      input.setAttribute('aria-label', `Baris ${row + 1}, kolom ${column + 1}`);
      input.setAttribute('aria-describedby', 'key-error-sel');
      rowElement.append(input);
    }
    matrixInputs.append(rowElement);
  }

  matrixField.append(matrixLabel, matrixInputs, createErrorElement('sel'));
  elements.keyFields.append(sizeField, matrixField);
}

function createErrorElement(name) {
  const error = document.createElement('p');
  error.className = 'error-message';
  error.id = `key-error-${name}`;
  error.setAttribute('role', 'alert');
  error.hidden = true;
  return error;
}

export function readRawKey(cipher) {
  if (cipher.id === 'hill') {
    const size = Number(elements.keyFields.querySelector('[data-key-field="n"]').value);
    const sel = Array.from({ length: size }, (_, row) =>
      Array.from({ length: size }, (_, column) =>
        elements.keyFields.querySelector(
          `[data-matrix-row="${row}"][data-matrix-column="${column}"]`,
        ).value,
      ),
    );
    return { n: String(size), sel };
  }

  return Object.fromEntries(
    cipher.keyFields.map(({ name }) => [
      name,
      elements.keyFields.querySelector(`[data-key-field="${name}"]`).value,
    ]),
  );
}

export function showKeyValidation(result) {
  for (const error of elements.keyFields.querySelectorAll('.error-message')) {
    error.hidden = true;
    error.textContent = '';
  }
  if (!result.ok) {
    const field = result.field ?? 'key';
    const error = elements.keyFields.querySelector(`#key-error-${field}`);
    if (error) {
      error.textContent = result.message;
      error.hidden = false;
    }
  }
}

export function renderVisualization(cipherId, validatedKey) {
  elements.visualization.replaceChildren();
  elements.visualization.hidden = true;
  if (validatedKey === null) {
    if (cipherId === 'playfair') {
      previousPlayfairSquare = '';
    }
    return;
  }

  const title = document.createElement('p');
  title.className = 'visualization-title';
  if (cipherId === 'playfair') {
    title.textContent = 'Tabel Playfair';
    const grid = document.createElement('div');
    grid.className = 'letter-grid';
    for (let index = 0; index < validatedKey.length; index += 1) {
      const letter = validatedKey[index];
      const tile = document.createElement('span');
      tile.className = previousPlayfairSquare
        && previousPlayfairSquare[index] !== letter
        ? 'letter-tile is-highlighted'
        : 'letter-tile';
      tile.textContent = letter;
      tile.setAttribute('aria-label', letter === 'I' ? 'I, juga mewakili J' : letter);
      grid.append(tile);
    }
    previousPlayfairSquare = validatedKey;
    const note = document.createElement('p');
    note.className = 'helper-text';
    note.textContent = 'J digabung ke I pada tabel.';
    elements.visualization.append(title, grid, note);
    elements.visualization.hidden = false;
  } else if (cipherId === 'hill') {
    title.textContent = `Matriks Hill ${validatedKey.length}×${validatedKey.length}`;
    elements.visualization.append(title);
    elements.visualization.hidden = false;
  }
}

export function setMessageError(message) {
  elements.messageError.textContent = message;
  elements.messageError.hidden = !message;
  elements.message.setAttribute('aria-invalid', String(Boolean(message)));
  elements.message.setAttribute('aria-describedby', 'message-error');
}

export function setFileInfo(message) {
  elements.fileInfo.textContent = message;
  elements.fileInfo.hidden = !message;
}

export function setControlsEnabled(encryptEnabled, decryptEnabled = encryptEnabled) {
  elements.encrypt.disabled = !encryptEnabled;
  elements.decrypt.disabled = !decryptEnabled;
}

export function setOutput(text, raw, hasResult = true) {
  elements.output.textContent = text;
  elements.output.dataset.raw = raw;
  elements.download.disabled = !hasResult;
}

export function setOutputStatus(message) {
  elements.outputStatus.textContent = message;
}

export function getOutputRaw() {
  return elements.output.dataset.raw ?? '';
}

export function focusOutput() {
  elements.resultCard.focus();
}

export function setThemeButton(isDark) {
  const label = isDark ? 'Beralih ke tema terang' : 'Beralih ke tema gelap';
  elements.theme.dataset.themeAction = isDark ? 'light' : 'dark';
  elements.theme.setAttribute('aria-label', label);
  elements.theme.title = label;
}

export function getElements() {
  return elements;
}

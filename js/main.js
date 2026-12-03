import { ciphers, getCipher } from './ciphers/index.js';
import {
  bytesToHex,
  bytesToText,
  hexToBytes,
  isTextBytes,
  normalizeAZ,
  textToBytes,
} from './text-utils.js';
import { copyText, downloadResult, readFile } from './io.js';
import {
  focusOutput,
  getElements,
  getOutputRaw,
  readRawKey,
  renderCipherCards,
  renderKeyFields,
  renderVisualization,
  setControlsEnabled,
  setFileInfo,
  setMessageError,
  setOutput,
  setOutputStatus,
  setThemeButton,
  showKeyValidation,
} from './ui.js';

const elements = getElements();
const BINARY_FILE_MESSAGE =
  'File biner tidak didukung untuk cipher 26 huruf. Gunakan file teks atau pilih Extended Vigenère.';
const state = {
  cipherId: ciphers[0].id,
  inputFile: null,
  hillSize: 2,
  keyValidation: null,
  output: null,
  outputMode: null,
  lastOperation: null,
  stepsStarted: false,
  stepsGeneration: 0,
  stepsFrame: null,
};

renderCipherCards(ciphers, state.cipherId, selectCipher);
renderKeyFields(getCipher(state.cipherId));
setOutput('Hasil akan muncul di sini.', '', false);
setThemeButton(window.matchMedia('(prefers-color-scheme: dark)').matches);
elements.copy.hidden = !navigator.clipboard
  || typeof navigator.clipboard.writeText !== 'function';
bindKeyInputs();
bindApplicationEvents();
updateValidation();

function bindApplicationEvents() {
  elements.message.addEventListener('input', () => {
    state.inputFile = null;
    setFileInfo('');
    updateValidation();
  });
  elements.fileInput.addEventListener('change', handleFileSelection);
  elements.encrypt.addEventListener('click', () => processMessage('encrypt'));
  elements.decrypt.addEventListener('click', () => processMessage('decrypt'));
  elements.copy.addEventListener('click', handleCopy);
  elements.download.addEventListener('click', handleDownload);
  elements.stepsToggle.addEventListener('click', toggleStepsPanel);
  elements.theme.addEventListener('click', toggleTheme);
}

function bindKeyInputs() {
  for (const input of elements.keyFields.querySelectorAll('input, select')) {
    input.addEventListener('input', handleKeyInput);
    input.addEventListener('change', handleKeyInput);
  }
}

function handleKeyInput(event) {
  if (event.target.dataset.matrixRow !== undefined
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    event.target.classList.remove('is-highlighted');
    requestAnimationFrame(() => event.target.classList.add('is-highlighted'));
    window.setTimeout(() => event.target.classList.remove('is-highlighted'), 600);
  }

  if (event.target.dataset.keyField === 'n') {
    const size = Number(event.target.value);
    const previous = Array.from({ length: state.hillSize }, (_, row) =>
      Array.from({ length: state.hillSize }, (_, column) =>
        elements.keyFields.querySelector(
          `[data-matrix-row="${row}"][data-matrix-column="${column}"]`,
        ).value,
      ),
    );
    const matrix = Array.from({ length: size }, (_, row) =>
      Array.from({ length: size }, (_, column) =>
        previous[row]?.[column] ?? (row === column ? '1' : '0'),
      ),
    );
    state.hillSize = size;
    renderKeyFields(getCipher(state.cipherId), { n: String(size), sel: matrix });
    bindKeyInputs();
  }
  updateValidation();
}

function selectCipher(cipherId) {
  state.cipherId = cipherId;
  state.output = null;
  state.lastOperation = null;
  resetStepsPanel();
  state.hillSize = 2;
  renderCipherCards(ciphers, cipherId, selectCipher);
  renderKeyFields(getCipher(cipherId));
  bindKeyInputs();
  setOutput('Hasil akan muncul di sini.', '', false);
  setOutputStatus('');
  updateValidation();
}

function updateValidation() {
  const cipher = getCipher(state.cipherId);
  const rawKey = readRawKey(cipher);
  state.keyValidation = cipher.validateKey(rawKey);
  showKeyValidation(state.keyValidation);
  const encryptionInput = validateMessage(cipher, 'encrypt');
  const decryptionInput = validateMessage(cipher, 'decrypt');
  setMessageError(encryptionInput.ok ? '' : encryptionInput.message);
  setControlsEnabled(
    state.keyValidation.ok && encryptionInput.ok,
    state.keyValidation.ok && decryptionInput.ok,
  );
  if (cipher.alphabet === 256
    && !state.inputFile
    && elements.message.value.length > 0
    && encryptionInput.ok
    && !decryptionInput.ok) {
    setOutputStatus('Format heksadesimal tidak valid. Untuk dekripsi, gunakan digit berpasangan 0–9 atau A–F.');
  } else if (state.output === null) {
    setOutputStatus('');
  }

  const visualizationKey = state.keyValidation.ok
    && ['playfair', 'hill'].includes(cipher.id)
    ? state.keyValidation.key
    : null;
  renderVisualization(cipher.id, visualizationKey);
}

function validateMessage(cipher, mode) {
  if (state.inputFile && state.inputFile.bytes.length === 0) {
    return { ok: false, message: 'Pesan wajib diisi' };
  }

  if (!state.inputFile && elements.message.value.length === 0) {
    return { ok: false, message: 'Pesan wajib diisi' };
  }

  if (cipher.alphabet === 26) {
    if (state.inputFile && !isTextBytes(state.inputFile.bytes)) {
      return {
        ok: false,
        message: BINARY_FILE_MESSAGE,
      };
    }

    const text = state.inputFile
      ? bytesToText(state.inputFile.bytes)
      : elements.message.value;
    return normalizeAZ(text)
      ? { ok: true }
      : { ok: false, message: 'Pesan tidak mengandung huruf A–Z' };
  }

  if (state.inputFile) {
    return { ok: true };
  }

  if (mode === 'decrypt') {
    return validateHexMessage(elements.message.value);
  }

  return { ok: true };
}

function validateHexMessage(value) {
  try {
    hexToBytes(value);
    return value.length > 0
      ? { ok: true }
      : { ok: false, message: 'Pesan wajib diisi' };
  } catch (error) {
    if (error instanceof Error && error.message === 'Format heksadesimal tidak valid') {
      return { ok: false, message: error.message };
    }
    throw error;
  }
}

async function handleFileSelection() {
  const file = elements.fileInput.files?.[0];
  if (!file) {
    return;
  }

  try {
    const bytes = await readFile(file);
    const cipher = getCipher(state.cipherId);
    if (cipher.alphabet === 26 && !isTextBytes(bytes)) {
      state.inputFile = null;
      elements.fileInput.value = '';
      setFileInfo('');
      updateValidation();
      setMessageError(
        BINARY_FILE_MESSAGE,
      );
      return;
    }

    state.inputFile = { name: file.name, bytes };
    if (cipher.alphabet === 26) {
      elements.message.value = bytesToText(bytes);
    } else {
      elements.message.value = '';
    }
    setFileInfo(`${file.name} · ${formatFileSize(file.size)}`);
    updateValidation();
  } catch (error) {
    if (error instanceof Error && error.message === 'Ukuran file maksimal 5 MB') {
      state.inputFile = null;
      elements.fileInput.value = '';
      setFileInfo('');
      setMessageError(error.message);
      updateValidation();
      setMessageError(error.message);
      return;
    }
    setMessageError(error instanceof Error ? error.message : 'File tidak dapat dibaca');
  }
}

function formatFileSize(size) {
  if (size < 1024) {
    return `${size} B`;
  }
  return size < 1024 * 1024
    ? `${(size / 1024).toFixed(1)} KB`
    : `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function getMessageInput(cipher, mode) {
  if (state.inputFile) {
    if (cipher.alphabet === 26) {
      return normalizeAZ(bytesToText(state.inputFile.bytes));
    }
    return state.inputFile.bytes;
  }

  if (cipher.alphabet === 26) {
    return normalizeAZ(elements.message.value);
  }
  return mode === 'decrypt'
    ? hexToBytes(elements.message.value)
    : textToBytes(elements.message.value);
}

function processMessage(mode) {
  const cipher = getCipher(state.cipherId);
  const validation = cipher.validateKey(readRawKey(cipher));
  showKeyValidation(validation);
  if (!validation.ok) {
    updateValidation();
    return;
  }

  const messageValidation = validateMessage(cipher, mode);
  setMessageError(messageValidation.ok ? '' : messageValidation.message);
  if (!messageValidation.ok) {
    updateValidation();
    return;
  }

  try {
    const input = getMessageInput(cipher, mode);
    const result = cipher[mode](input, validation.key);
    state.output = result;
    state.outputMode = mode;
    state.lastOperation = {
      cipherId: cipher.id,
      input,
      key: validation.key,
      mode,
    };

    if (cipher.alphabet === 256) {
      const displayed = mode === 'encrypt' || !isTextBytes(result)
        ? bytesToHex(result)
        : bytesToText(result);
      setOutput(displayed, displayed, true);
    } else {
      const raw = result;
      setOutput(groupText(raw), raw, true);
    }
    resetStepsPanel();
    elements.stepsToggle.hidden = false;
    setOutputStatus(mode === 'encrypt' ? 'Enkripsi selesai.' : 'Dekripsi selesai.');
    focusOutput();
  } catch (error) {
    setOutputStatus(error instanceof Error ? error.message : 'Pesan tidak dapat diproses');
  }
}

function toggleStepsPanel() {
  const isExpanded = elements.stepsToggle.getAttribute('aria-expanded') === 'true';
  elements.stepsToggle.setAttribute('aria-expanded', String(!isExpanded));
  elements.stepsToggle.textContent = isExpanded ? 'Lihat langkah' : 'Tutup langkah';
  elements.stepsPanel.hidden = isExpanded;

  if (!isExpanded && !state.stepsStarted) {
    renderAlgorithmSteps();
  }
}

function resetStepsPanel() {
  state.stepsGeneration += 1;
  if (state.stepsFrame !== null) {
    cancelAnimationFrame(state.stepsFrame);
    state.stepsFrame = null;
  }
  state.stepsStarted = false;
  elements.stepsToggle.hidden = true;
  elements.stepsToggle.setAttribute('aria-expanded', 'false');
  elements.stepsToggle.textContent = 'Lihat langkah';
  elements.stepsPanel.hidden = true;
  elements.stepsStatus.textContent = '';
  elements.algorithmSteps.replaceChildren();
}

function renderAlgorithmSteps() {
  if (!state.lastOperation) {
    return;
  }

  const { cipherId, input, key, mode } = state.lastOperation;
  const generation = ++state.stepsGeneration;
  const iterator = getCipher(cipherId).steps(input, key, mode)[Symbol.iterator]();
  let count = 0;
  let lastProgressCount = 0;
  state.stepsStarted = true;
  elements.algorithmSteps.replaceChildren();
  elements.stepsStatus.textContent = 'Menyiapkan seluruh langkah...';

  const renderBatch = () => {
    if (generation !== state.stepsGeneration) {
      return;
    }

    const startedAt = performance.now();
    let chunk = '';
    try {
      while (chunk.length < 65536 && performance.now() - startedAt < 8) {
        const next = iterator.next();
        if (next.done) {
          if (chunk) {
            elements.algorithmSteps.append(document.createTextNode(chunk));
          }
          elements.stepsStatus.textContent = `${count.toLocaleString('id-ID')} langkah ditampilkan.`;
          state.stepsFrame = null;
          return;
        }
        chunk += `${next.value}\n`;
        count += 1;
      }

      if (chunk) {
        elements.algorithmSteps.append(document.createTextNode(chunk));
      }
      if (count - lastProgressCount >= 100000) {
        elements.stepsStatus.textContent = `${count.toLocaleString('id-ID')} langkah dimuat...`;
        lastProgressCount = count;
      }
      state.stepsFrame = requestAnimationFrame(renderBatch);
    } catch (error) {
      elements.stepsStatus.textContent = error instanceof Error
        ? `Langkah tidak dapat ditampilkan: ${error.message}`
        : 'Langkah tidak dapat ditampilkan.';
      state.stepsStarted = false;
      state.stepsFrame = null;
    }
  };

  renderBatch();
}

function groupText(text) {
  return text.match(/.{1,5}/g)?.join(' ') ?? '';
}

async function handleCopy() {
  try {
    await copyText(getOutputRaw());
    setOutputStatus('Hasil disalin.');
  } catch (error) {
    setOutputStatus(error instanceof Error ? error.message : 'Hasil gagal disalin');
  }
}

function handleDownload() {
  if (state.output === null) {
    return;
  }
  try {
    downloadResult(state.output, state.cipherId, state.outputMode);
    setOutputStatus('Unduhan dimulai.');
  } catch (error) {
    setOutputStatus(error instanceof Error ? error.message : 'Hasil gagal diunduh');
  }
}

function toggleTheme() {
  const root = document.documentElement;
  const isDark = root.dataset.theme
    ? root.dataset.theme === 'dark'
    : window.matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = isDark ? 'light' : 'dark';
  setThemeButton(!isDark);
}

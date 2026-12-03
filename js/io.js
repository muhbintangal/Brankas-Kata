export const MAX_FILE_SIZE = 5 * 1024 * 1024;

export async function readFile(file) {
  if (file.size > MAX_FILE_SIZE) {
    throw new Error('Ukuran file maksimal 5 MB');
  }

  return new Uint8Array(await file.arrayBuffer());
}

export function downloadResult(result, cipherId, mode) {
  const isBytes = result instanceof Uint8Array;
  const extension = isBytes ? 'bin' : 'txt';
  const blob = new Blob([result], {
    type: isBytes ? 'application/octet-stream' : 'text/plain;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `hasil_${cipherId}_${mode}.${extension}`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function copyText(text) {
  if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
    throw new Error('Clipboard tidak didukung browser ini');
  }
  await navigator.clipboard.writeText(text);
}

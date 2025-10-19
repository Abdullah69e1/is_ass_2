const el = id => document.getElementById(id);

const algorithm = el('algorithm');
const inputText = el('inputText');
const outputText = el('outputText');
const encryptBtn = el('encryptBtn');
const decryptBtn = el('decryptBtn');
const copyBtn = el('copyBtn');
const message = el('message');
const caesarParams = el('caesarParams');
const keyParams = el('keyParams');
const shiftInput = el('shift');
const keyInput = el('key');

function showMessage(msg, isError) {
  message.textContent = msg || '';
  message.className = isError ? 'message error' : 'message';
}

function updateParams() {
  const alg = algorithm.value;
  caesarParams.classList.toggle('hidden', alg !== 'caesar');
  keyParams.classList.toggle('hidden', alg !== 'aes');
  // Disable decrypt for hash algorithms
  if (alg === 'sha256') {
    decryptBtn.disabled = true;
  } else {
    decryptBtn.disabled = false;
  }
}

algorithm.addEventListener('change', updateParams);

async function callApi(path, payload) {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

encryptBtn.addEventListener('click', async () => {
  showMessage('');
  const alg = algorithm.value;
  const text = inputText.value;
  if (!text) return showMessage('Please enter text to encrypt', true);
  if (!alg) return showMessage('Please select an algorithm', true);

  if (alg === 'sha256') {
    const resp = await callApi('/api/hash', { algorithm: 'sha256', text });
    if (resp.error) return showMessage(resp.error, true);
    outputText.value = resp.hash;
    return;
  }

  const payload = { algorithm: alg, text };
  if (alg === 'aes') payload.key = keyInput.value;
  if (alg === 'caesar') payload.shift = Number(shiftInput.value || 0);

  const resp = await callApi('/api/encrypt', payload);
  if (resp.error) return showMessage(resp.error, true);
  outputText.value = resp.ciphertext;
});

decryptBtn.addEventListener('click', async () => {
  showMessage('');
  const alg = algorithm.value;
  const text = inputText.value;
  if (!text) return showMessage('Please enter text to decrypt', true);
  if (!alg) return showMessage('Please select an algorithm', true);

  const payload = { algorithm: alg, text };
  if (alg === 'aes') payload.key = keyInput.value;
  if (alg === 'caesar') payload.shift = Number(shiftInput.value || 0);

  const resp = await callApi('/api/decrypt', payload);
  if (resp.error) return showMessage(resp.error, true);
  outputText.value = resp.plaintext;
});

copyBtn.addEventListener('click', async () => {
  if (!outputText.value) return showMessage('Nothing to copy', true);
  try {
    await navigator.clipboard.writeText(outputText.value);
    showMessage('Copied to clipboard');
  } catch (err) {
    showMessage('Copy failed: ' + err.message, true);
  }
});

// Initialize
updateParams();

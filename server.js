const express = require('express');
const bodyParser = require('body-parser');
const crypto = require('crypto');
const path = require('path');

const app = express();
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Helper: Caesar cipher
function caesarEncrypt(text, shift) {
  if (!text) return '';
  shift = ((shift % 26) + 26) % 26;
  return text.split('').map(ch => {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) {
      return String.fromCharCode(((code - 65 + shift) % 26) + 65);
    }
    if (code >= 97 && code <= 122) {
      return String.fromCharCode(((code - 97 + shift) % 26) + 97);
    }
    return ch;
  }).join('');
}

function caesarDecrypt(text, shift) {
  return caesarEncrypt(text, -shift);
}

// Utility: derive key from password using PBKDF2
function deriveKey(password, salt, iterations = 100000, keyLen = 32) {
  return crypto.pbkdf2Sync(password, salt, iterations, keyLen, 'sha256');
}

// AES-256-GCM encrypt/decrypt
function aesGcmEncrypt(plaintext, password) {
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12); // recommended 12 bytes for GCM
  const key = deriveKey(password, salt);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const enc = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  // return base64 concatenation: salt|iv|tag|cipher
  return Buffer.concat([salt, iv, tag, enc]).toString('base64');
}

function aesGcmDecrypt(b64, password) {
  const data = Buffer.from(b64, 'base64');
  const salt = data.slice(0, 16);
  const iv = data.slice(16, 28);
  const tag = data.slice(28, 44);
  const ciphertext = data.slice(44);
  const key = deriveKey(password, salt);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return decrypted.toString('utf8');
}

app.post('/api/encrypt', (req, res) => {
  const { algorithm, text, key, shift } = req.body;
  if (!algorithm) return res.status(400).json({ error: 'Algorithm required' });
  if (!text) return res.status(400).json({ error: 'Text is required' });

  try {
    let result;
    switch (algorithm) {
      case 'caesar':
        result = caesarEncrypt(text, Number(shift) || 0);
        break;
      case 'aes':
        if (!key) return res.status(400).json({ error: 'Key required for AES' });
        result = aesGcmEncrypt(text, key);
        break;
      case 'base64':
        result = Buffer.from(text, 'utf8').toString('base64');
        break;
      default:
        return res.status(400).json({ error: 'Unsupported algorithm' });
    }
    res.json({ ciphertext: result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/decrypt', (req, res) => {
  const { algorithm, text, key, shift } = req.body;
  if (!algorithm) return res.status(400).json({ error: 'Algorithm required' });
  if (!text) return res.status(400).json({ error: 'Text is required' });

  try {
    let result;
    switch (algorithm) {
      case 'caesar':
        result = caesarDecrypt(text, Number(shift) || 0);
        break;
      case 'aes':
        if (!key) return res.status(400).json({ error: 'Key required for AES' });
        result = aesGcmDecrypt(text, key);
        break;
      case 'base64':
        result = Buffer.from(text, 'base64').toString('utf8');
        break;
      default:
        return res.status(400).json({ error: 'Unsupported algorithm' });
    }
    res.json({ plaintext: result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/hash', (req, res) => {
  const { algorithm, text } = req.body;
  if (!algorithm) return res.status(400).json({ error: 'Algorithm required' });
  if (!text) return res.status(400).json({ error: 'Text is required' });

  try {
    let hash;
    switch (algorithm) {
      case 'sha256':
        hash = crypto.createHash('sha256').update(text, 'utf8').digest('hex');
        break;
      default:
        return res.status(400).json({ error: 'Unsupported hash algorithm' });
    }
    res.json({ hash });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;

if (require.main === module) {
  app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
}

module.exports = app;

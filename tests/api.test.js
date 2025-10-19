const request = require('supertest');
const app = require('../server');

test('caesar encrypt/decrypt', async () => {
  const text = 'Hello Test';
  const enc = await request(app)
    .post('/api/encrypt')
    .send({ algorithm: 'caesar', text, shift: 4 })
    .set('Content-Type', 'application/json');
  expect(enc.status).toBe(200);
  expect(enc.body.ciphertext).toBeDefined();

  const dec = await request(app)
    .post('/api/decrypt')
    .send({ algorithm: 'caesar', text: enc.body.ciphertext, shift: 4 })
    .set('Content-Type', 'application/json');
  expect(dec.status).toBe(200);
  expect(dec.body.plaintext).toBe(text);
});

test('aes-gcm encrypt/decrypt roundtrip', async () => {
  const text = 'Secret testing message';
  const key = 'strongpassword123!';
  const enc = await request(app)
    .post('/api/encrypt')
    .send({ algorithm: 'aes', text, key })
    .set('Content-Type', 'application/json');
  expect(enc.status).toBe(200);
  expect(enc.body.ciphertext).toBeDefined();

  const dec = await request(app)
    .post('/api/decrypt')
    .send({ algorithm: 'aes', text: enc.body.ciphertext, key })
    .set('Content-Type', 'application/json');
  expect(dec.status).toBe(200);
  expect(dec.body.plaintext).toBe(text);
});

test('sha256 hash', async () => {
  const text = 'hello';
  const h = await request(app)
    .post('/api/hash')
    .send({ algorithm: 'sha256', text })
    .set('Content-Type', 'application/json');
  expect(h.status).toBe(200);
  expect(h.body.hash).toBeDefined();
  expect(h.body.hash.length).toBe(64);
});

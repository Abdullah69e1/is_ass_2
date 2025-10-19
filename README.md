# Web Text Encryption Tool

Simple single-page app (Node.js + Express backend) to encrypt and decrypt text using multiple algorithms. Includes Caesar, AES (via CryptoJS), and Base64. Also provides SHA-256 hashing endpoint.

Setup

1. Install dependencies:

   npm install

2. Start the server:

   npm start

Open http://localhost:3000 in your browser.

Hashing

The app also provides a SHA-256 hashing option (select "SHA-256 (hash)") in the algorithm dropdown. When selected, the Encrypt button will compute the one-way SHA-256 digest and display it in the output area. Decrypt is disabled for hashes.

Tests

Run the unit tests (Jest + Supertest) with:

```powershell
npm test
```

Security note

AES has been upgraded to use PBKDF2 (password -> key) and AES-256-GCM for authenticated encryption. The ciphertext returned by the server is a base64 blob that encodes salt|iv|tag|ciphertext.

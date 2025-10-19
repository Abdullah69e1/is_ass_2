# Report: Web Text Encryption Tool

This small project implements a web-based text encryption tool with the following features:

- Caesar cipher: a classical substitution cipher shifting alphabetic characters by a specified integer. It's not secure but useful for demonstration.
- AES (Advanced Encryption Standard): symmetric encryption using CryptoJS AES with a password-derived key. Provides confidentiality when a strong password is used.
- Base64: encoding scheme (not encryption) that transforms binary/text into ASCII characters; useful for transporting data but not secure.
- SHA-256 hashing endpoint: one-way cryptographic hash; useful for integrity and storing digests.

The frontend is a single-page app that calls Express API endpoints to perform encryption/decryption. Validation prevents empty inputs and requires algorithm selection. Bonus features: decryption and copy-to-clipboard.

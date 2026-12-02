// Seals a file so that only the holder of one private key can open it: the build for the registered iPhones
// carries the iPhone's id and the owner's name in its profile, and the files of a run of this public repository
// can be fetched by others. The public key is delivery-key.pem beside this script; the private key never comes
// near the repository.
// Use: node seal.js <file> <sealed file>
// Form of the sealed file: "SEAL1", the length of the wrapped key (2 bytes), the key for the file wrapped with
// RSA-OAEP (SHA-256), the 12 bytes of the nonce, the 16 bytes of the tag, then the file in AES-256-GCM.
const crypto = require('crypto'), fs = require('fs'), path = require('path');

function seal(plain, publicKey) {
  const key = crypto.randomBytes(32), nonce = crypto.randomBytes(12);
  const wrapped = crypto.publicEncrypt({ key: publicKey, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, key);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, nonce);
  const body = Buffer.concat([cipher.update(plain), cipher.final()]);
  const len = Buffer.alloc(2); len.writeUInt16BE(wrapped.length);
  return Buffer.concat([Buffer.from('SEAL1'), len, wrapped, nonce, cipher.getAuthTag(), body]);
}

function open(sealed, privateKey) {
  if (sealed.subarray(0, 5).toString() !== 'SEAL1') throw new Error('Not a sealed file.');
  const n = sealed.readUInt16BE(5); let at = 7;
  const wrapped = sealed.subarray(at, at += n), nonce = sealed.subarray(at, at += 12), tag = sealed.subarray(at, at += 16);
  const key = crypto.privateDecrypt({ key: privateKey, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, wrapped);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, nonce); decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(sealed.subarray(at)), decipher.final()]);
}

if (require.main === module) {
  const [from, to] = process.argv.slice(2);
  if (!from || !to) { console.error('Use: node seal.js <file> <sealed file>'); process.exit(2); }
  const plain = fs.readFileSync(from);
  fs.writeFileSync(to, seal(plain, fs.readFileSync(path.join(__dirname, 'delivery-key.pem'), 'utf8')));
  console.log('Sealed ' + path.basename(from) + ' (' + Math.round(plain.length / 1024) + ' KB); only the delivery key opens it.');
}
module.exports = { seal, open };

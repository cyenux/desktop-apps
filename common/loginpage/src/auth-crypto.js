/*
 * SPDX-FileCopyrightText: Halo Business
 * SPDX-License-Identifier: AGPL-3.0-only
 */

(function (global) {
    'use strict';

    var SHA256_K = [
        0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
        0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
        0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
        0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
        0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
        0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
        0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
        0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];

    function rotr(x, n) {
        return (x >>> n) | (x << (32 - n));
    }

    function rotl(x, n) {
        return (x << n) | (x >>> (32 - n));
    }

    function sha256(bytes) {
        var len = bytes.length;
        var bitLenHi = Math.floor((len * 8) / 0x100000000);
        var bitLenLo = (len * 8) >>> 0;
        var paddedLen = Math.ceil((len + 9) / 64) * 64;
        var padded = new Uint8Array(paddedLen);
        padded.set(bytes, 0);
        padded[len] = 0x80;
        var view = new DataView(padded.buffer);
        view.setUint32(paddedLen - 8, bitLenHi, false);
        view.setUint32(paddedLen - 4, bitLenLo, false);

        var h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
        var h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
        var w = new Uint32Array(64);

        for (var offset = 0; offset < paddedLen; offset += 64) {
            for (var i = 0; i < 16; i++) {
                w[i] = view.getUint32(offset + i * 4, false);
            }
            for (var j = 16; j < 64; j++) {
                var s0 = rotr(w[j - 15], 7) ^ rotr(w[j - 15], 18) ^ (w[j - 15] >>> 3);
                var s1 = rotr(w[j - 2], 17) ^ rotr(w[j - 2], 19) ^ (w[j - 2] >>> 10);
                w[j] = (w[j - 16] + s0 + w[j - 7] + s1) >>> 0;
            }
            var a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
            for (var k = 0; k < 64; k++) {
                var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
                var ch = (e & f) ^ ((~e) & g);
                var temp1 = (h + S1 + ch + SHA256_K[k] + w[k]) >>> 0;
                var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
                var maj = (a & b) ^ (a & c) ^ (b & c);
                var temp2 = (S0 + maj) >>> 0;
                h = g; g = f; f = e; e = (d + temp1) >>> 0;
                d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
            }
            h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
            h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
        }

        var out = new Uint8Array(32);
        var outView = new DataView(out.buffer);
        var hs = [h0, h1, h2, h3, h4, h5, h6, h7];
        for (var m = 0; m < 8; m++) {
            outView.setUint32(m * 4, hs[m], false);
        }
        return out;
    }

    function sha1(bytes) {
        var len = bytes.length;
        var bitLenHi = Math.floor((len * 8) / 0x100000000);
        var bitLenLo = (len * 8) >>> 0;
        var paddedLen = Math.ceil((len + 9) / 64) * 64;
        var padded = new Uint8Array(paddedLen);
        padded.set(bytes, 0);
        padded[len] = 0x80;
        var view = new DataView(padded.buffer);
        view.setUint32(paddedLen - 8, bitLenHi, false);
        view.setUint32(paddedLen - 4, bitLenLo, false);

        var h0 = 0x67452301, h1 = 0xefcdab89, h2 = 0x98badcfe, h3 = 0x10325476, h4 = 0xc3d2e1f0;
        var w = new Uint32Array(80);

        for (var offset = 0; offset < paddedLen; offset += 64) {
            for (var i = 0; i < 16; i++) {
                w[i] = view.getUint32(offset + i * 4, false);
            }
            for (var j = 16; j < 80; j++) {
                w[j] = rotl(w[j - 3] ^ w[j - 8] ^ w[j - 14] ^ w[j - 16], 1) >>> 0;
            }
            var a = h0, b = h1, c = h2, d = h3, e = h4;
            for (var k = 0; k < 80; k++) {
                var fn, kc;
                if (k < 20) {
                    fn = (b & c) | ((~b) & d);
                    kc = 0x5a827999;
                } else if (k < 40) {
                    fn = b ^ c ^ d;
                    kc = 0x6ed9eba1;
                } else if (k < 60) {
                    fn = (b & c) | (b & d) | (c & d);
                    kc = 0x8f1bbcdc;
                } else {
                    fn = b ^ c ^ d;
                    kc = 0xca62c1d6;
                }
                var temp = (rotl(a, 5) + fn + e + kc + w[k]) >>> 0;
                e = d; d = c; c = rotl(b, 30) >>> 0; b = a; a = temp;
            }
            h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0;
            h3 = (h3 + d) >>> 0; h4 = (h4 + e) >>> 0;
        }

        var out = new Uint8Array(20);
        var outView = new DataView(out.buffer);
        var hs = [h0, h1, h2, h3, h4];
        for (var m = 0; m < 5; m++) {
            outView.setUint32(m * 4, hs[m], false);
        }
        return out;
    }

    function base64ToBytes(b64) {
        var clean = String(b64)
            .replace(/-----BEGIN[^-]*-----/g, '')
            .replace(/-----END[^-]*-----/g, '')
            .replace(/\s+/g, '');
        if (typeof atob === 'function') {
            var bin = atob(clean);
            var arr = new Uint8Array(bin.length);
            for (var i = 0; i < bin.length; i++) {
                arr[i] = bin.charCodeAt(i);
            }
            return arr;
        }
        if (typeof Buffer !== 'undefined') {
            return new Uint8Array(Buffer.from(clean, 'base64'));
        }
        throw new Error('Base64 decoder unavailable');
    }

    function bytesToBase64(bytes) {
        if (typeof btoa === 'function') {
            var chunks = [];
            for (var i = 0; i < bytes.length; i += 0x8000) {
                chunks.push(String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)));
            }
            return btoa(chunks.join(''));
        }
        if (typeof Buffer !== 'undefined') {
            return Buffer.from(bytes).toString('base64');
        }
        throw new Error('Base64 encoder unavailable');
    }

    function utf8Encode(str) {
        if (typeof TextEncoder !== 'undefined') {
            return new TextEncoder().encode(str);
        }
        var escaped = unescape(encodeURIComponent(str));
        var bytes = new Uint8Array(escaped.length);
        for (var i = 0; i < escaped.length; i++) {
            bytes[i] = escaped.charCodeAt(i);
        }
        return bytes;
    }

    function readAsn1Length(bytes, pos) {
        var first = bytes[pos];
        if (first < 0x80) {
            return { length: first, next: pos + 1 };
        }
        var numBytes = first & 0x7f;
        if (numBytes === 0 || numBytes > 4 || pos + 1 + numBytes > bytes.length) {
            throw new Error('Invalid ASN.1 length');
        }
        var len = 0;
        for (var i = 0; i < numBytes; i++) {
            len = (len << 8) | bytes[pos + 1 + i];
        }
        return { length: len, next: pos + 1 + numBytes };
    }

    function readAsn1Element(bytes, pos) {
        if (pos >= bytes.length) {
            throw new Error('Unexpected end of ASN.1 data');
        }
        var tag = bytes[pos];
        var lenInfo = readAsn1Length(bytes, pos + 1);
        var start = lenInfo.next;
        var end = start + lenInfo.length;
        if (end > bytes.length) {
            throw new Error('ASN.1 element exceeds buffer');
        }
        return { tag: tag, start: start, end: end, content: bytes.subarray(start, end) };
    }

    function bytesToBigInt(bytes) {
        var hex = [];
        for (var i = 0; i < bytes.length; i++) {
            hex.push(bytes[i].toString(16).padStart(2, '0'));
        }
        return hex.length ? BigInt('0x' + hex.join('')) : 0n;
    }

    function bigIntToBytes(val, targetLength) {
        var hex = val.toString(16);
        if (hex.length % 2 === 1) {
            hex = '0' + hex;
        }
        var byteLen = hex.length / 2;
        if (byteLen > targetLength) {
            throw new Error('Integer overflow for RSA modulus');
        }
        var out = new Uint8Array(targetLength);
        var offset = targetLength - byteLen;
        for (var i = 0; i < byteLen; i++) {
            out[offset + i] = parseInt(hex.substr(i * 2, 2), 16);
        }
        return out;
    }

    function stripLeadingZeros(bytes) {
        var i = 0;
        while (i < bytes.length - 1 && bytes[i] === 0) {
            i++;
        }
        return bytes.subarray(i);
    }

    function parseSpkiRsaKey(spkiBase64) {
        var der = base64ToBytes(spkiBase64);
        var root = readAsn1Element(der, 0);
        if (root.tag !== 0x30) {
            throw new Error('Expected SubjectPublicKeyInfo SEQUENCE');
        }
        var rsaKeyBytes;
        var firstChild = readAsn1Element(der, root.start);
        if (firstChild.tag === 0x30) {
            // Standard X.509 SPKI: SEQUENCE { AlgorithmIdentifier SEQUENCE, BIT STRING }
            var bitString = readAsn1Element(der, firstChild.end);
            if (bitString.tag !== 0x03 || bitString.content.length < 2 || bitString.content[0] !== 0x00) {
                throw new Error('Expected SPKI BIT STRING');
            }
            rsaKeyBytes = bitString.content.subarray(1);
        } else if (firstChild.tag === 0x02) {
            // PKCS#1 RSAPublicKey: SEQUENCE { modulus INTEGER, publicExponent INTEGER }
            rsaKeyBytes = der.subarray(0, root.end);
        } else {
            throw new Error('Unsupported public key format');
        }

        var rsaSeq = readAsn1Element(rsaKeyBytes, 0);
        if (rsaSeq.tag !== 0x30) {
            throw new Error('Expected RSAPublicKey SEQUENCE');
        }
        var modElem = readAsn1Element(rsaKeyBytes, rsaSeq.start);
        var expElem = readAsn1Element(rsaKeyBytes, modElem.end);
        if (modElem.tag !== 0x02 || expElem.tag !== 0x02) {
            throw new Error('Expected INTEGER modulus and exponent');
        }

        var modUnsigned = stripLeadingZeros(modElem.content);
        var expUnsigned = stripLeadingZeros(expElem.content);
        return {
            n: bytesToBigInt(modUnsigned),
            e: bytesToBigInt(expUnsigned),
            k: modUnsigned.length
        };
    }

    function mgf1Sha1(seed, maskLen) {
        var hLen = 20;
        var out = new Uint8Array(maskLen);
        var counter = 0;
        var input = new Uint8Array(seed.length + 4);
        input.set(seed, 0);

        for (var offset = 0; offset < maskLen; offset += hLen) {
            input[seed.length] = (counter >>> 24) & 0xff;
            input[seed.length + 1] = (counter >>> 16) & 0xff;
            input[seed.length + 2] = (counter >>> 8) & 0xff;
            input[seed.length + 3] = counter & 0xff;
            var digest = sha1(input);
            var copyLen = Math.min(hLen, maskLen - offset);
            out.set(digest.subarray(0, copyLen), offset);
            counter++;
        }
        return out;
    }

    function modPow(base, exp, mod) {
        var result = 1n;
        var b = base % mod;
        var e = exp;
        while (e > 0n) {
            if ((e & 1n) === 1n) {
                result = (result * b) % mod;
            }
            e >>= 1n;
            b = (b * b) % mod;
        }
        return result;
    }

    function getRandomBytes(length) {
        var out = new Uint8Array(length);
        var cryptoObj = global.crypto || (typeof require === 'function' ? require('crypto').webcrypto : null);
        if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
            throw new Error('CSPRNG unavailable');
        }
        cryptoObj.getRandomValues(out);
        return out;
    }

    /**
     * Encrypt plaintext using RSA-OAEP (Hash=SHA-256, MGF1=SHA-1, empty label).
     * Matches bw-client server auth password encryption contract.
     */
    function encryptPassword(spkiBase64, plaintext) {
        var key = parseSpkiRsaKey(spkiBase64);
        var m = utf8Encode(String(plaintext));
        var hLen = 32; // SHA-256
        if (m.length > key.k - 2 * hLen - 2) {
            throw new Error('Message too long for RSA key size');
        }

        var lHash = sha256(new Uint8Array(0));
        var psLen = key.k - m.length - 2 * hLen - 2;
        var dbLen = key.k - hLen - 1;
        var db = new Uint8Array(dbLen);
        db.set(lHash, 0);
        // PS bytes [hLen .. hLen + psLen - 1] remain 0x00
        db[hLen + psLen] = 0x01;
        db.set(m, hLen + psLen + 1);

        var seed = getRandomBytes(hLen);
        var dbMask = mgf1Sha1(seed, dbLen);
        var maskedDb = new Uint8Array(dbLen);
        for (var i = 0; i < dbLen; i++) {
            maskedDb[i] = db[i] ^ dbMask[i];
        }

        var seedMask = mgf1Sha1(maskedDb, hLen);
        var maskedSeed = new Uint8Array(hLen);
        for (var j = 0; j < hLen; j++) {
            maskedSeed[j] = seed[j] ^ seedMask[j];
        }

        var em = new Uint8Array(key.k);
        em[0] = 0x00;
        em.set(maskedSeed, 1);
        em.set(maskedDb, 1 + hLen);

        var mInt = bytesToBigInt(em);
        var cInt = modPow(mInt, key.e, key.n);
        var cBytes = bigIntToBytes(cInt, key.k);
        return bytesToBase64(cBytes);
    }

    global.HaloAuthCrypto = {
        encryptPassword: encryptPassword,
        _sha256: sha256,
        _sha1: sha1
    };
})(typeof window !== 'undefined' ? window : globalThis);

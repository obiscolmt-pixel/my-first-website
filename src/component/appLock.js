// App lock: 4-digit PIN (stored only as a salted hash on this phone)
// + optional fingerprint / face unlock through the phone's own biometrics (WebAuthn).
// This is a lock on the device. It stops someone who picks up an unlocked phone.

export const LOCK_AFTER_MS = 5 * 60 * 1000; // lock again after 5 minutes away
export const MAX_ATTEMPTS = 5;

const keyFor = (uid) => `obisco_lock_${uid}`;

export const getCurrentUserId = () => {
  try {
    const token = localStorage.getItem("token");
    if (!token || token === "null") return null;
    const u = JSON.parse(localStorage.getItem("user") || "{}");
    return u._id || u.id || null;
  } catch {
    return null;
  }
};

const read = (uid) => {
  try {
    return JSON.parse(localStorage.getItem(keyFor(uid)) || "null");
  } catch {
    return null;
  }
};
const write = (uid, data) => localStorage.setItem(keyFor(uid), JSON.stringify(data));

const toHex = (buf) =>
  [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const randomHex = (n = 16) => toHex(crypto.getRandomValues(new Uint8Array(n)));
const hashPin = async (pin, salt) =>
  toHex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}:${pin}`)));
const toB64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export const isValidPin = (pin) => /^\d{4}$/.test(String(pin || ""));

// Is there a lock for the person who is logged in?
export const hasLock = () => {
  const uid = getCurrentUserId();
  return !!(uid && read(uid)?.hash);
};

export const hasBiometric = () => {
  const uid = getCurrentUserId();
  return !!(uid && read(uid)?.cred);
};

export const setPin = async (pin) => {
  const uid = getCurrentUserId();
  if (!uid) throw new Error("Please sign in first");
  if (!isValidPin(pin)) throw new Error("PIN must be 4 digits");
  const salt = randomHex();
  const old = read(uid);
  write(uid, { salt, hash: await hashPin(pin, salt), cred: old?.cred || null });
};

export const verifyPin = async (pin) => {
  const uid = getCurrentUserId();
  const lock = uid && read(uid);
  if (!lock) return false;
  return (await hashPin(pin, lock.salt)) === lock.hash;
};

export const removeLock = (uid = getCurrentUserId()) => {
  if (uid) localStorage.removeItem(keyFor(uid));
};

export const biometricAvailable = async () => {
  try {
    if (!window.PublicKeyCredential || !navigator.credentials) return false;
    return await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
};

export const enableBiometric = async () => {
  const uid = getCurrentUserId();
  const lock = uid && read(uid);
  if (!lock) throw new Error("Set a PIN first");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const cred = await navigator.credentials.create({
    publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      rp: { name: "Obisco Store", id: window.location.hostname },
      user: {
        id: new TextEncoder().encode(String(uid)),
        name: user.email || "customer",
        displayName: user.fullName || "Obisco customer",
      },
      pubKeyCredParams: [
        { type: "public-key", alg: -7 },
        { type: "public-key", alg: -257 },
      ],
      authenticatorSelection: {
        authenticatorAttachment: "platform",
        userVerification: "required",
        residentKey: "discouraged",
      },
      timeout: 60000,
      attestation: "none",
    },
  });
  write(uid, { ...lock, cred: toB64(cred.rawId) });
};

export const disableBiometric = () => {
  const uid = getCurrentUserId();
  const lock = uid && read(uid);
  if (lock) write(uid, { ...lock, cred: null });
};

// true = the phone confirmed it is the owner; false = cancelled or failed
export const verifyBiometric = async () => {
  try {
    const uid = getCurrentUserId();
    const lock = uid && read(uid);
    if (!lock?.cred) return false;
    await navigator.credentials.get({
      publicKey: {
        challenge: crypto.getRandomValues(new Uint8Array(32)),
        rpId: window.location.hostname,
        allowCredentials: [{ type: "public-key", id: fromB64(lock.cred), transports: ["internal"] }],
        userVerification: "required",
        timeout: 60000,
      },
    });
    return true;
  } catch {
    return false;
  }
};

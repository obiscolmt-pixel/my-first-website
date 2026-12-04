import React, { useEffect, useState, useCallback } from "react";
import {
  verifyPin,
  verifyBiometric,
  hasBiometric,
  removeLock,
  getCurrentUserId,
  MAX_ATTEMPTS,
} from "./appLock.js";

const FingerprintIcon = () => (
  <svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 11a3 3 0 0 0-3 3c0 2 .5 3.5 1.5 5" />
    <path d="M12 11a3 3 0 0 1 3 3c0 3-1 5-2.5 7" />
    <path d="M7 14a5 5 0 0 1 10 0c0 1.7-.2 3.2-.7 4.5" />
    <path d="M4.5 14a7.5 7.5 0 0 1 15 0" />
    <path d="M8 4.5A9 9 0 0 1 21 13" />
  </svg>
);

export default function LockScreen({ onUnlock }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [busy, setBusy] = useState(false);
  const [confirmForgot, setConfirmForgot] = useState(false);
  const bio = hasBiometric();
  const tooMany = attempts >= MAX_ATTEMPTS;

  const tryBiometric = useCallback(async () => {
    if (!bio) return;
    setBusy(true);
    const ok = await verifyBiometric();
    setBusy(false);
    if (ok) onUnlock();
  }, [bio, onUnlock]);

  // Ask for fingerprint / face as soon as the lock appears
  useEffect(() => {
    tryBiometric();
  }, [tryBiometric]);

  const press = async (digit) => {
    if (busy || tooMany) return;
    const next = (pin + digit).slice(0, 4);
    setPin(next);
    setError("");
    if (next.length === 4) {
      setBusy(true);
      const ok = await verifyPin(next);
      setBusy(false);
      if (ok) {
        onUnlock();
      } else {
        const n = attempts + 1;
        setAttempts(n);
        setPin("");
        setError(
          n >= MAX_ATTEMPTS
            ? "Too many wrong tries. Sign in with your password."
            : `Wrong PIN. ${MAX_ATTEMPTS - n} ${MAX_ATTEMPTS - n === 1 ? "try" : "tries"} left.`
        );
      }
    }
  };

  const backspace = () => {
    if (busy) return;
    setPin((p) => p.slice(0, -1));
  };

  // Forgot PIN: sign out and use the normal password login
  const signOutAndReset = () => {
    removeLock(getCurrentUserId());
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.reload();
  };

  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
  const keyClass =
    "w-[72px] h-[72px] rounded-full bg-gray-800 text-white text-2xl font-bold flex items-center justify-center active:bg-gray-700 disabled:opacity-40 transition";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="App locked"
      style={{ position: "fixed", inset: 0, zIndex: 10000 }}
      className="bg-gray-900 flex flex-col items-center justify-center px-6 text-center"
    >
      <p className="text-orange-500 font-black text-3xl">Obisco Store</p>
      <p className="text-gray-300 text-sm mt-2">
        {tooMany ? "App locked" : "Enter your PIN to continue"}
      </p>

      <div className="flex gap-4 mt-8" aria-label={`${pin.length} of 4 digits entered`}>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`w-4 h-4 rounded-full border-2 ${
              i < pin.length ? "bg-orange-500 border-orange-500" : "border-gray-500"
            }`}
          />
        ))}
      </div>

      <p className="h-6 mt-4 text-sm font-semibold text-red-400" role="alert">
        {error}
      </p>

      {!tooMany && (
        <div className="grid grid-cols-3 gap-5 mt-4">
          {keys.map((k) => (
            <button key={k} onClick={() => press(k)} disabled={busy} className={keyClass} aria-label={k}>
              {k}
            </button>
          ))}
          {bio ? (
            <button onClick={tryBiometric} disabled={busy} className={keyClass} aria-label="Use fingerprint or face">
              <FingerprintIcon />
            </button>
          ) : (
            <span />
          )}
          <button onClick={() => press("0")} disabled={busy} className={keyClass} aria-label="0">
            0
          </button>
          <button onClick={backspace} disabled={busy} className={keyClass} aria-label="Delete last digit">
            ⌫
          </button>
        </div>
      )}

      {!confirmForgot && !tooMany && (
        <button
          onClick={() => setConfirmForgot(true)}
          className="mt-8 h-11 px-4 text-sm font-bold text-orange-400"
        >
          Forgot PIN?
        </button>
      )}

      {(confirmForgot || tooMany) && (
        <div className="mt-8 max-w-xs">
          <p className="text-gray-300 text-sm">
            You will be signed out. Sign in again with your password, then set a new PIN.
          </p>
          <button
            onClick={signOutAndReset}
            className="mt-4 w-full h-12 rounded-full bg-orange-500 text-gray-900 font-black text-sm"
          >
            Sign out and use password
          </button>
          {!tooMany && (
            <button onClick={() => setConfirmForgot(false)} className="mt-2 h-11 text-sm font-bold text-gray-400">
              Cancel
            </button>
          )}
        </div>
      )}
    </div>
  );
}

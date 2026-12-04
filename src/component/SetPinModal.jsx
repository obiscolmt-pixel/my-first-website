import React, { useEffect, useState } from "react";
import { setPin, isValidPin, biometricAvailable, enableBiometric, hasBiometric } from "./appLock.js";

// Steps: enter -> confirm -> (optional) fingerprint/face -> done
export default function SetPinModal({ title = "Set an app PIN", onDone, onCancel }) {
  const [step, setStep] = useState("enter");
  const [first, setFirst] = useState("");
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [canBio, setCanBio] = useState(false);

  useEffect(() => {
    biometricAvailable().then(setCanBio);
  }, []);

  const clean = (v) => v.replace(/\D/g, "").slice(0, 4);

  const next = async () => {
    setError("");
    if (!isValidPin(value)) return setError("PIN must be 4 digits");
    if (step === "enter") {
      setFirst(value);
      setValue("");
      setStep("confirm");
      return;
    }
    if (value !== first) {
      setValue("");
      setFirst("");
      setStep("enter");
      return setError("PINs did not match. Start again.");
    }
    setBusy(true);
    try {
      await setPin(value);
      if (canBio && !hasBiometric()) setStep("bio");
      else onDone();
    } catch (e) {
      setError(e.message || "Could not save PIN");
    } finally {
      setBusy(false);
    }
  };

  const enableBio = async () => {
    setBusy(true);
    setError("");
    try {
      await enableBiometric();
      onDone();
    } catch {
      setError("Could not turn on fingerprint / face. Your PIN still works.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 bg-black/60 z-[250] flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl">
        <h3 className="font-black text-gray-900 text-lg">{title}</h3>

        {step !== "bio" && (
          <>
            <p className="text-sm text-gray-600 mt-1">
              {step === "enter"
                ? "Choose a 4-digit PIN. You will enter it when you open the app."
                : "Enter the same PIN again to confirm."}
            </p>
            <label className="sr-only" htmlFor="obisco-pin">PIN</label>
            <input
              id="obisco-pin"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              value={value}
              onChange={(e) => setValue(clean(e.target.value))}
              onKeyDown={(e) => e.key === "Enter" && next()}
              placeholder="••••"
              autoFocus
              className="mt-4 w-full border border-gray-300 rounded-2xl px-4 py-3 text-center text-2xl tracking-[0.6em] focus:outline-none focus:border-orange-500"
            />
          </>
        )}

        {step === "bio" && (
          <p className="text-sm text-gray-600 mt-1">
            Your PIN is set. Do you also want to open the app with your fingerprint or face?
          </p>
        )}

        {error && (
          <p className="mt-3 text-sm font-semibold text-red-700" role="alert">
            {error}
          </p>
        )}

        <div className="flex gap-3 mt-5">
          {step !== "bio" ? (
            <>
              <button
                onClick={onCancel}
                className="flex-1 h-12 border border-gray-300 text-gray-700 font-bold rounded-full text-sm"
              >
                Not now
              </button>
              <button
                onClick={next}
                disabled={busy}
                className="flex-1 h-12 bg-orange-700 text-white font-bold rounded-full text-sm disabled:opacity-50"
              >
                {step === "enter" ? "Next" : "Save PIN"}
              </button>
            </>
          ) : (
            <>
              <button
                onClick={onDone}
                className="flex-1 h-12 border border-gray-300 text-gray-700 font-bold rounded-full text-sm"
              >
                Skip
              </button>
              <button
                onClick={enableBio}
                disabled={busy}
                className="flex-1 h-12 bg-orange-700 text-white font-bold rounded-full text-sm disabled:opacity-50"
              >
                Turn on
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

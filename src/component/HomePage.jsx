import React, { useEffect, useState } from "react";
import { getWallet } from "../api/api.js";

const LIBRARY_URL = "https://obisco-library.netlify.app";
const WHATSAPP_URL = "https://wa.me/2349049863067";

const Icon = ({ children, size = 40, stroke = 2 }) => (
  <svg
    aria-hidden="true"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={stroke}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </svg>
);

const BoltIcon = (p) => <Icon {...p}><path d="M13 2L4 14h7l-1 8 9-12h-7z" /></Icon>;
const BookIcon = (p) => (
  <Icon {...p}>
    <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" />
    <path d="M4 19V5M9 7h6" />
  </Icon>
);
const PhoneIcon = (p) => (
  <Icon {...p}>
    <rect x="7" y="2" width="10" height="20" rx="2" />
    <path d="M11 18h2" />
  </Icon>
);
const ShirtIcon = (p) => (
  <Icon {...p}>
    <path d="M8 3L2 6l2 5 3-1v11h10V10l3 1 2-5-6-3a4 4 0 0 1-8 0z" />
  </Icon>
);
const PlusIcon = (p) => <Icon {...p}><path d="M12 5v14M5 12h14" /></Icon>;
const ChatIcon = (p) => (
  <Icon {...p}>
    <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
  </Icon>
);
const ArrowOut = (p) => <Icon {...p}><path d="M7 17L17 7M9 7h8v8" /></Icon>;
const ArrowIn = (p) => <Icon {...p}><path d="M17 7L7 17M15 17H7V9" /></Icon>;

const formatWhen = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d)) return "";
  const now = new Date();
  const time = d.toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" });
  const sameDay = (a, b) => a.toDateString() === b.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (sameDay(d, now)) return `Today, ${time}`;
  if (sameDay(d, yesterday)) return `Yesterday, ${time}`;
  return `${d.toLocaleDateString("en-NG", { day: "numeric", month: "short" })}, ${time}`;
};

const isLoggedIn = () => {
  try {
    const t = localStorage.getItem("token");
    return !!t && t !== "null";
  } catch {
    return false;
  }
};

export default function HomePage({
  setActiveDepartment,
  setShowVTU,
  setWalletOpen,
  walletBalance = 0,
}) {
  const loggedIn = isLoggedIn();
  const [activity, setActivity] = useState([]);

  // Latest two wallet transactions; refreshed whenever the balance changes
  useEffect(() => {
    if (!isLoggedIn()) {
      setActivity([]);
      return;
    }
    let cancelled = false;
    getWallet()
      .then((data) => {
        if (!cancelled) setActivity((data?.transactions || []).slice(0, 2));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [walletBalance]);

  const goDepartment = (dept) => {
    setActiveDepartment(dept);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 pt-4 pb-8 flex flex-col gap-3.5">
      {/* Wallet balance */}
      <div className="bg-gray-900 rounded-3xl p-4 flex items-center justify-between">
        <button onClick={() => setWalletOpen(true)} className="text-left">
          <p className="text-gray-300 text-xs font-bold tracking-widest">WALLET BALANCE</p>
          <p className="text-orange-400 font-black text-3xl leading-tight mt-1">
            {loggedIn ? `₦${Number(walletBalance).toLocaleString()}` : "₦0"}
          </p>
        </button>
        <button
          onClick={() => setWalletOpen(true)}
          className="h-11 px-4 rounded-full bg-orange-500 text-gray-900 font-black text-sm flex items-center gap-1.5 active:scale-95 transition"
        >
          <PlusIcon size={16} stroke={3} /> Fund Wallet
        </button>
      </div>

      {/* Recent activity */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-bold tracking-widest text-gray-600">RECENT ACTIVITY</span>
          {loggedIn && (
            <button
              onClick={() => setWalletOpen(true)}
              className="h-8 px-1 text-orange-700 text-sm font-bold"
            >
              See all
            </button>
          )}
        </div>

        {!loggedIn && (
          <div className="border-[1.5px] border-gray-200 rounded-2xl bg-white p-3 text-sm text-gray-600">
            Sign in to see your recent activity
          </div>
        )}

        {loggedIn && activity.length === 0 && (
          <div className="border-[1.5px] border-gray-200 rounded-2xl bg-white p-3 text-sm text-gray-600">
            Your purchases will appear here
          </div>
        )}

        {loggedIn &&
          activity.map((t, i) => {
            const credit = t.type === "credit";
            return (
              <div
                key={t._id || i}
                className="border-[1.5px] border-gray-200 rounded-2xl bg-white px-3 py-2 min-h-[52px] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center ${
                      credit ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    }`}
                  >
                    {credit ? <ArrowIn size={18} stroke={2.6} /> : <ArrowOut size={18} stroke={2.6} />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">
                      {t.description || (credit ? "Money in" : "Money out")}
                    </p>
                    <p className="text-xs text-gray-600">{formatWhen(t.createdAt)}</p>
                  </div>
                </div>
                <span className={`text-[15px] font-black flex-shrink-0 ${credit ? "text-green-700" : "text-red-700"}`}>
                  {credit ? "+" : "−"}₦{Number(t.amount || 0).toLocaleString()}
                </span>
              </div>
            );
          })}
      </div>

      {/* Main blocks */}
      <div className="grid grid-cols-2 gap-3.5">
        <button
          onClick={() => setShowVTU(true)}
          className="bg-orange-700 text-white rounded-3xl p-4 min-h-[120px] flex flex-col justify-between text-left active:scale-95 transition"
        >
          <BoltIcon />
          <div>
            <p className="font-black text-[22px] leading-tight">Pay Bills</p>
            <p className="text-[13px] font-medium mt-1">Airtime, Data, Light &amp; TV</p>
          </div>
        </button>

        <button
          onClick={() => window.open(LIBRARY_URL, "_blank", "noopener")}
          className="bg-violet-700 text-white rounded-3xl p-4 min-h-[120px] flex flex-col justify-between text-left active:scale-95 transition"
        >
          <BookIcon />
          <div>
            <p className="font-black text-[22px] leading-tight">Library</p>
            <p className="text-[13px] font-medium mt-1">Read &amp; buy e-books</p>
          </div>
        </button>

        <button
          onClick={() => goDepartment("gadgets")}
          className="bg-blue-700 text-white rounded-3xl p-4 min-h-[120px] flex flex-col justify-between text-left active:scale-95 transition"
        >
          <PhoneIcon />
          <div>
            <p className="font-black text-[22px] leading-tight">Gadgets</p>
            <p className="text-[13px] font-medium mt-1">Phones, Laptops &amp; More</p>
          </div>
        </button>

        <button
          onClick={() => goDepartment("fashion")}
          className="bg-gray-900 text-white rounded-3xl p-4 min-h-[120px] flex flex-col justify-between text-left active:scale-95 transition"
        >
          <ShirtIcon />
          <div>
            <p className="font-black text-[22px] leading-tight">Fashion</p>
            <p className="text-[13px] font-medium mt-1 text-gray-300">Clothes, Shoes &amp; Style</p>
          </div>
        </button>
      </div>

      {/* Help */}
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="h-[52px] rounded-2xl bg-gray-100 text-gray-900 text-sm font-bold flex items-center justify-center gap-2"
      >
        <ChatIcon size={18} stroke={2.2} /> Help on WhatsApp
      </a>
    </div>
  );
}
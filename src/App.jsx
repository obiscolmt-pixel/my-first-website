import React, { useState, useEffect } from "react";
import Navbar from "./component/Navbar";
import Products from "./component/Products";
import Footer from "./component/Footer";
import CartSidebar from "./component/cartSidebar";
import AuthModal from "./component/AuthModal";
import TrackOrder from "./component/TrackOrder";
import AdminDashboard from "./component/AdminDashboard";
import ChatBot from "./component/ChatBot";
import WishlistSidebar from "./component/WishListSidebar";
import OrderHistory from "./component/OrderHistory";
import FashionPage from "./component/FashionPage";
import LifestylePage from "./component/LifestylePage";
import RegisterBusiness from "./component/RegisterBusiness";
import CookieBanner from "./component/CookieBanner";
import PrivacyPolicy from "./component/PrivacyPolicy";
import TermsConditions from "./component/TermsConditions";
import ProfilePage from "./component/ProfilePage";
import VTUPage from "./component/VTUPage";
import WalletPage from "./component/WalletPage.jsx";
import { messaging, getToken } from "./firebase";
import SellerLogin from "./component/SellerLogin";
import SellerDashboard from "./component/SellerDashboard";
import UpdateNotification from "./component/UpdateNotification";
import RefundPolicy from "./component/RefundPolicy";
import ShippingPolicy from "./component/ShippingPolicy";
import { getWallet } from "./api/api.js";
import HomePage from "./component/HomePage";
import DeleteAccount from "./component/DeleteAccount";
import LockScreen from "./component/LockScreen";
import SetPinModal from "./component/SetPinModal";
import { hasLock, getCurrentUserId, LOCK_AFTER_MS } from "./component/appLock";

// ── Onboarding Component ──
const Onboarding = ({ onDone }) => {
  const [step, setStep] = useState(0);

  const requestNotification = async () => {
    let granted = false;
    if ("Notification" in window) {
      const permission = await Notification.requestPermission();
      granted = permission === "granted";
    }
    onDone(granted);
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        backgroundColor: "#111827",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        textAlign: "center",
      }}
    >
      {step === 0 && (
        <>
          <img
            src="/icons/icon-512.png"
            alt="Obisco Store"
            style={{ width: 120, height: 120, borderRadius: 24, marginBottom: 24 }}
          />
          <h1 style={{ color: "#f97316", fontSize: 32, fontWeight: 900, margin: 0 }}>
            Obisco Store
          </h1>
          <p style={{ color: "#9ca3af", fontSize: 15, marginTop: 8 }}>
            Your one-stop shop in Nigeria
          </p>
          <button
            onClick={() => setStep(1)}
            style={{
              marginTop: 40, backgroundColor: "#f97316", color: "white",
              border: "none", borderRadius: 50, padding: "14px 40px",
              fontSize: 16, fontWeight: 700, cursor: "pointer",
            }}
          >
            Get Started
          </button>
        </>
      )}

      {step === 1 && (
        <>
          <div style={{ fontSize: 64, marginBottom: 16 }}>🔔</div>
          <h2 style={{ color: "white", fontSize: 24, fontWeight: 800, margin: 0 }}>
            Stay Updated!
          </h2>
          <p style={{ color: "#9ca3af", fontSize: 15, marginTop: 12, maxWidth: 300, lineHeight: 1.6 }}>
            Get notified about new deals, order updates and exclusive offers from Obisco Store.
          </p>
          <button
            onClick={requestNotification}
            style={{
              marginTop: 32, backgroundColor: "#f97316", color: "white",
              border: "none", borderRadius: 50, padding: "14px 40px",
              fontSize: 16, fontWeight: 700, cursor: "pointer",
            }}
          >
            Allow Notifications
          </button>
          <button
            onClick={() => onDone(false)}
            style={{
              marginTop: 12, backgroundColor: "transparent", color: "#6b7280",
              border: "none", fontSize: 14, cursor: "pointer",
            }}
          >
            Skip for now
          </button>
        </>
      )}
    </div>
  );
};

const App = () => {
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [activeDepartment, setActiveDepartment] = useState("home");
  const [cartItems, setCartItems] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [trackOpen, setTrackOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [registerBizOpen, setRegisterBizOpen] = useState(false);
  const [orderHistoryOpen, setOrderHistoryOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [showVTU, setShowVTU] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [sellerLoginOpen, setSellerLoginOpen] = useState(false);
  const [sellerDashboardOpen, setSellerDashboardOpen] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);
  const [shippingOpen, setShippingOpen] = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);
  const [walletBalance, setWalletBalance] = useState(0);
  const [locked, setLocked] = useState(() => hasLock());
  const [showLockOffer, setShowLockOffer] = useState(false);
  const [showSetPin, setShowSetPin] = useState(false);

  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("obisco_wishlist")) || [];
    } catch {
      return [];
    }
  });
  const [wishlistOpen, setWishlistOpen] = useState(false);

  // ── Fetch wallet balance ──
  const refreshWallet = async () => {
    const token = localStorage.getItem('token');
    if (!token || token === 'null') return;
    try {
      const data = await getWallet();
      if (data.balance !== undefined) {
        setWalletBalance(data.balance);
      }
    } catch {
      // silent fail
    }
  };

  // ALL useEffects must be before any early returns
  useEffect(() => {
    const timer = setTimeout(() => refreshWallet(), 300);
    const handleFocus = () => refreshWallet();
    window.addEventListener('focus', handleFocus);
    window.addEventListener('wallet:updated', handleFocus);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('wallet:updated', handleFocus);
    };
  }, []);


  useEffect(() => {
    if (!authOpen) {
      refreshWallet();
    }
  }, [authOpen]);

  useEffect(() => {
    const path = window.location.pathname;
    if (path === "/refund-policy") setRefundOpen(true);
    if (path === "/shipping-policy") setShippingOpen(true);
  }, []);

  useEffect(() => {
    let startY = 0;
    let startX = 0;
    let isPulling = false;
    const handleTouchStart = (e) => {
      startY = e.touches[0].clientY;
      startX = e.touches[0].clientX;
    };
    const handleTouchMove = (e) => {
      const currentY = e.touches[0].clientY;
      const currentX = e.touches[0].clientX;
      const diffY = currentY - startY;
      const diffX = Math.abs(currentX - startX);
      if (diffY > 150 && diffX < 30 && window.scrollY === 0) {
        isPulling = true;
      }
    };
    const handleTouchEnd = () => {
      if (isPulling) {
        isPulling = false;
        window.location.reload();
      }
    };
    document.addEventListener("touchstart", handleTouchStart);
    document.addEventListener("touchmove", handleTouchMove);
    document.addEventListener("touchend", handleTouchEnd);
    return () => {
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleTouchEnd);
    };
  }, []);

  useEffect(() => {
    const hasOnboarded = localStorage.getItem("obisco_onboarded");
    if (!hasOnboarded) {
      setShowOnboarding(true);
    }
  }, []);

  useEffect(() => {
    const hasOnboarded = localStorage.getItem("obisco_onboarded");
    if (hasOnboarded && Notification.permission === "granted") {
      requestNotificationToken();
    }
  }, []);

  // ── App lock: lock again when the app was in the background for a while ──
  useEffect(() => {
    let hiddenAt = null;
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenAt = Date.now();
        return;
      }
      if (hiddenAt && Date.now() - hiddenAt > LOCK_AFTER_MS && hasLock()) {
        setLocked(true);
      }
      hiddenAt = null;
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // ── App lock: offer a PIN once to logged-in customers who have none ──
  useEffect(() => {
    if (authOpen || showOnboarding) return;
    const uid = getCurrentUserId();
    if (!uid || hasLock() || localStorage.getItem(`obisco_lock_offer_${uid}`)) return;
    const t = setTimeout(() => setShowLockOffer(true), 1500);
    return () => clearTimeout(t);
  }, [authOpen, showOnboarding]);

  const dismissLockOffer = () => {
    const uid = getCurrentUserId();
    if (uid) localStorage.setItem(`obisco_lock_offer_${uid}`, "1");
    setShowLockOffer(false);
  };

  const requestNotificationToken = async () => {
    try {
      if (!messaging) return;
      const token = await getToken(messaging, {
        vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
      });
      if (token) {
        console.log("FCM Token:", token);
        await fetch(`${import.meta.env.VITE_API_URL}/api/notifications/save-token`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ token }),
        });
      }
    } catch (err) {
      console.log("Notification token error:", err.message);
    }
  };

  const handleOnboardingDone = (permissionGranted = false) => {
    localStorage.setItem("obisco_onboarded", "true");
    setShowOnboarding(false);
    if (permissionGranted) {
      requestNotificationToken();
    }
  };

  const addToCart = (item) => {
    const itemId = item._id || item.id;
    setCartItems((prev) => {
      const existing = prev.find((i) => {
        const existingId = i._id || i.id;
        return existingId && itemId && existingId === itemId;
      });
      if (existing) {
        return prev.map((i) => {
          const existingId = i._id || i.id;
          return existingId === itemId ? { ...i, quantity: i.quantity + 1 } : i;
        });
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCartItems((prev) => prev.filter((i) => i._id !== id && i.id !== id));
  };

  const increaseQty = (id) => {
    setCartItems((prev) =>
      prev.map((i) =>
        i._id === id || i.id === id ? { ...i, quantity: i.quantity + 1 } : i,
      ),
    );
  };

  const decreaseQty = (id) => {
    setCartItems((prev) =>
      prev
        .map((i) =>
          i._id === id || i.id === id ? { ...i, quantity: i.quantity - 1 } : i,
        )
        .filter((i) => i.quantity > 0),
    );
  };

  const addToWishlist = (item) => {
    const itemId = item._id || item.id;
    setWishlist((prev) => {
      const exists = prev.find((i) => {
        const existingId = i._id || i.id;
        return existingId && itemId && existingId === itemId;
      });
      if (exists) {
        const updated = prev.filter((i) => {
          const existingId = i._id || i.id;
          return existingId !== itemId;
        });
        localStorage.setItem("obisco_wishlist", JSON.stringify(updated));
        return updated;
      }
      const updated = [...prev, item];
      localStorage.setItem("obisco_wishlist", JSON.stringify(updated));
      return updated;
    });
  };

  const isWishlisted = (id) => wishlist.some((i) => (i._id || i.id) === id);

  const handleCategoryClick = (category) => {
    setSelectedCategory(category);
    setSearchQuery("");
    setTimeout(() => {
      document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const sharedProps = {
    addToCart,
    addToWishlist,
    isWishlisted,
    searchQuery,
    setSearchQuery,
  };

  // ── Early returns for standalone pages (AFTER all hooks) ──
  if (window.location.pathname === "/delete-account") {
    return <DeleteAccount />;
  }
  if (window.location.pathname === "/privacy-policy") {
    return <PrivacyPolicy open={true} setOpen={() => {}} />;
  }
 

  return (
    <>
      {showOnboarding && <Onboarding onDone={handleOnboardingDone} />}

      {locked && <LockScreen onUnlock={() => setLocked(false)} />}

      {showLockOffer && !showSetPin && !locked && (
        <div
          role="dialog"
          aria-label="Protect your wallet"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-96 z-[200] bg-gray-900 text-white rounded-3xl p-5 shadow-2xl"
        >
          <p className="font-black text-base">Protect your wallet</p>
          <p className="text-sm text-gray-300 mt-1">
            Set a 4-digit PIN so only you can open the app.
          </p>
          <div className="flex gap-3 mt-4">
            <button
              onClick={dismissLockOffer}
              className="flex-1 h-11 rounded-full border border-gray-600 text-gray-200 font-bold text-sm"
            >
              Not now
            </button>
            <button
              onClick={() => setShowSetPin(true)}
              className="flex-1 h-11 rounded-full bg-orange-500 text-gray-900 font-black text-sm"
            >
              Set PIN
            </button>
          </div>
        </div>
      )}

      {showSetPin && (
        <SetPinModal
          onDone={() => {
            setShowSetPin(false);
            dismissLockOffer();
          }}
          onCancel={() => {
            setShowSetPin(false);
            dismissLockOffer();
          }}
        />
      )}


      <Navbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        cartItems={cartItems}
        setCartOpen={setCartOpen}
        setAuthOpen={setAuthOpen}
        setTrackOpen={setTrackOpen}
        setAdminOpen={setAdminOpen}
        wishlist={wishlist}
        setWishlistOpen={setWishlistOpen}
        setOrderHistoryOpen={setOrderHistoryOpen}
        activeDepartment={activeDepartment}
        setActiveDepartment={setActiveDepartment}
        setRegisterBizOpen={setRegisterBizOpen}
        setShowVTU={setShowVTU}
        setProfileOpen={setProfileOpen}
        setSellerLoginOpen={setSellerLoginOpen}
        setWalletOpen={setWalletOpen}
        walletBalance={walletBalance}
      />

      {activeDepartment === "home" && (
        <HomePage
          addToCart={addToCart}
          addToWishlist={addToWishlist}
          isWishlisted={isWishlisted}
          setActiveDepartment={setActiveDepartment}
          setShowVTU={setShowVTU}
          setWalletOpen={setWalletOpen}
          walletBalance={walletBalance}
        />
      )}
      {activeDepartment === "gadgets" && (
        <Products
          searchQuery={searchQuery}
          addToCart={addToCart}
          addToWishlist={addToWishlist}
          isWishlisted={isWishlisted}
        />
      )}
      {activeDepartment === "fashion" && <FashionPage {...sharedProps} />}
      

      <Footer
        setPrivacyOpen={setPrivacyOpen}
        setTermsOpen={setTermsOpen}
        setRefundOpen={setRefundOpen}
        setShippingOpen={setShippingOpen}
      />

      <CartSidebar
        cartOpen={cartOpen}
        setCartOpen={setCartOpen}
        cartItems={cartItems}
        removeFromCart={removeFromCart}
        increaseQty={increaseQty}
        decreaseQty={decreaseQty}
        setCartItems={setCartItems}
        walletBalance={walletBalance}
        onWalletUpdated={refreshWallet}
      />
      <WishlistSidebar
        wishlistOpen={wishlistOpen}
        setWishlistOpen={setWishlistOpen}
        wishlist={wishlist}
        addToCart={addToCart}
        addToWishlist={addToWishlist}
      />
      <OrderHistory
        orderHistoryOpen={orderHistoryOpen}
        setOrderHistoryOpen={setOrderHistoryOpen}
      />
      <AuthModal authOpen={authOpen} setAuthOpen={setAuthOpen} />
      <TrackOrder trackOpen={trackOpen} setTrackOpen={setTrackOpen} />
      <AdminDashboard adminOpen={adminOpen} setAdminOpen={setAdminOpen} />
      <RegisterBusiness
        registerBizOpen={registerBizOpen}
        setRegisterBizOpen={setRegisterBizOpen}
      />
      <CookieBanner />
      <PrivacyPolicy open={privacyOpen} setOpen={setPrivacyOpen} />
      <TermsConditions open={termsOpen} setOpen={setTermsOpen} />
      <RefundPolicy open={refundOpen} setOpen={setRefundOpen} />
      <ShippingPolicy open={shippingOpen} setOpen={setShippingOpen} />

      {showVTU && (
        <VTUPage
          onClose={() => {
            setShowVTU(false);
            document.body.style.overflow = "";
            document.body.style.position = "";
            document.body.style.top = "";
            document.body.style.width = "";
          }}
        />
      )}
      {walletOpen && (
        <WalletPage
          onClose={() => {
            setWalletOpen(false);
            refreshWallet();
          }}
        />
      )}
      <ProfilePage
        profileOpen={profileOpen}
        setProfileOpen={setProfileOpen}
        wishlist={wishlist}
      />
      {sellerLoginOpen && (
        <SellerLogin
          onClose={() => setSellerLoginOpen(false)}
          onLoginSuccess={() => {
            setSellerLoginOpen(false);
            setSellerDashboardOpen(true);
          }}
        />
      )}
      {sellerDashboardOpen && (
        <SellerDashboard onClose={() => setSellerDashboardOpen(false)} />
      )}
      <UpdateNotification />
    </>
  );
};

export default App;
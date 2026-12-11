import { get } from "firebase/database";
import { usersRestoran } from "../firebase/refs";

const FCM_URL = "https://fcm-server-topaz.vercel.app/api/sendOrderNotification";
const CREDIT_TTL_MS = 2 * 60 * 1000;
const MAX_TRACKED_ORDER_IDS = 300;

const notifiedOrderIds = new Set();
const rtdbCredits = new Map();
const fcmCredits = new Map();

let audioCtx = null;
let audioUnlocked = false;

export const isNewOrderTitle = (title) => {
  if (!title) return false;
  const lower = String(title).trim().toLowerCase();
  return (
    lower.startsWith("nova narudžba") ||
    lower.startsWith("nova narudzba") ||
    lower.startsWith("new order") ||
    lower.startsWith("neue bestellung") ||
    lower.startsWith("nouvelle commande") ||
    lower.startsWith("porosi e re")
  );
};

export const getDepartmentItemsBody = (order, department) => {
  if (!order?.name) return "";
  const names = String(order.name).split(/\r?\n/);
  const types = Array.isArray(order.itemTypes) ? order.itemTypes : [];
  const matched = [];
  for (let i = 0; i < names.length; i += 1) {
    const name = names[i]?.trim();
    if (!name) continue;
    const type = types.length === 0 ? "food" : types[i] === "drinks" ? "drinks" : "food";
    if (type === department) {
      matched.push(name);
    }
  }
  return matched.length > 0 ? matched.join("\n") : String(order.name || "");
};

const extractWaiterSuffix = (title) => {
  if (!title) return "";
  const t = String(title).trim();
  const lower = t.toLowerCase();
  const prefixes = [
    "nova narudžba od ",
    "nova narudzba od ",
    "new order from ",
    "neue bestellung von ",
    "nouvelle commande de ",
    "porosi e re nga ",
    "nova narudžba",
    "nova narudzba",
    "new order",
    "neue bestellung",
    "nouvelle commande",
    "porosi e re",
  ];
  for (const prefix of prefixes) {
    if (lower.startsWith(prefix)) {
      return t.slice(prefix.length).trim().toLowerCase();
    }
  }
  return lower;
};

const buildSignature = (title, body) => {
  const waiter = extractWaiterSuffix(title);
  const normalizedBody = String(body || "").trim().replace(/\s+/g, " ");
  return `${waiter}\n${normalizedBody}`;
};

const pruneExpiredCredits = (map, now) => {
  for (const [key, entry] of map.entries()) {
    if (now - entry.updatedAt > CREDIT_TTL_MS) {
      map.delete(key);
    }
  }
};

const addCredit = (map, key, now) => {
  const existing = map.get(key);
  if (!existing) {
    map.set(key, { count: 1, updatedAt: now });
  } else {
    existing.count += 1;
    existing.updatedAt = now;
  }
};

const consumeCredit = (map, key) => {
  const existing = map.get(key);
  if (!existing || existing.count <= 0) return false;
  existing.count -= 1;
  if (existing.count <= 0) {
    map.delete(key);
  }
  return true;
};

const trackOrderId = (orderId) => {
  if (!orderId) return;
  if (notifiedOrderIds.size >= MAX_TRACKED_ORDER_IDS) {
    const oldest = notifiedOrderIds.values().next().value;
    if (oldest !== undefined) notifiedOrderIds.delete(oldest);
  }
  notifiedOrderIds.add(orderId);
};

export const markOrderNotifiedFromRtdb = (orderId, title, body) => {
  const now = Date.now();
  pruneExpiredCredits(rtdbCredits, now);
  pruneExpiredCredits(fcmCredits, now);

  if (orderId) {
    if (notifiedOrderIds.has(orderId)) return false;
    trackOrderId(orderId);
  }

  const signature = buildSignature(title, body);
  if (consumeCredit(fcmCredits, signature)) {
    return false;
  }

  addCredit(rtdbCredits, signature, now);
  return true;
};

export const markOrderNotifiedFromFcm = (orderId, title, body) => {
  const now = Date.now();
  pruneExpiredCredits(rtdbCredits, now);
  pruneExpiredCredits(fcmCredits, now);

  if (orderId) {
    if (notifiedOrderIds.has(orderId)) return false;
    trackOrderId(orderId);
  }

  const signature = buildSignature(title, body);
  if (consumeCredit(rtdbCredits, signature)) {
    return false;
  }

  addCredit(fcmCredits, signature, now);
  return true;
};

const getAudioContext = () => {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx || audioCtx.state === "closed") {
    audioCtx = new Ctx();
  }
  return audioCtx;
};

export const isKitchenAudioUnlocked = () => audioUnlocked;

export const unlockKitchenAudio = async () => {
  try {
    const ctx = getAudioContext();
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      await ctx.resume();
    }
    audioUnlocked = ctx.state === "running";
    return audioUnlocked;
  } catch {
    return false;
  }
};

export const playNewOrderSound = async () => {
  try {
    const ctx = getAudioContext();
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      await ctx.resume();
    }
    if (ctx.state !== "running") return false;
    audioUnlocked = true;

    const now = ctx.currentTime;
    const notes = [
      { freq: 880, start: 0, dur: 0.16 },
      { freq: 1174.66, start: 0.17, dur: 0.28 },
    ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(note.freq, now + note.start);
      gain.gain.setValueAtTime(0.001, now + note.start);
      gain.gain.exponentialRampToValueAtTime(0.32, now + note.start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + note.start + note.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.start);
      osc.stop(now + note.start + note.dur + 0.02);
    }
    return true;
  } catch {
    return false;
  }
};

export const showSingleWebNotification = async ({
  title,
  body,
  url = "/kitchen",
}) => {
  try {
    if (
      typeof window === "undefined" ||
      !("Notification" in window) ||
      Notification.permission !== "granted"
    ) {
      return false;
    }

    const safeTitle = String(title || "Nova narudžba").trim();
    const safeBody = String(body || "Imate novu narudžbu").trim();

    if ("serviceWorker" in navigator) {
      try {
        const reg = await navigator.serviceWorker.getRegistration("/firebase-messaging-sw.js")
          || await navigator.serviceWorker.ready;
        if (reg && typeof reg.showNotification === "function") {
          try {
            const existing = await reg.getNotifications();
            existing.forEach((n) => n.close());
          } catch { }
          await reg.showNotification(safeTitle, {
            body: safeBody,
            icon: "/icon-192.png",
            badge: "/badge.png",
            vibrate: [0, 400, 200, 400],
            tag: "restaurant-order",
            renotify: true,
            data: { url },
          });
          return true;
        }
      } catch {
        // Fallback to window Notification below
      }
    }

    const notif = new Notification(safeTitle, {
      body: safeBody,
      icon: "/icon-192.png",
      tag: "restaurant-order",
      renotify: true,
    });
    notif.onclick = () => {
      try {
        window.focus();
      } catch { }
      notif.close();
    };
    return true;
  } catch {
    return false;
  }
};

export const sendNewOrderPush = async (orderData) => {
  try {
    if (!orderData?.orderId) return;
    const types = Array.isArray(orderData.itemTypes) ? orderData.itemTypes : [];
    const hasFood = types.length === 0 || types.some((t) => t !== "drinks");
    const hasDrinks = types.some((t) => t === "drinks");
    if (!hasFood && !hasDrinks) return;

    const waiter = String(orderData.orderPersonName || "").trim();
    const title = waiter ? `Nova narudžba od ${waiter}` : "Nova narudžba";
    const foodBody = hasFood ? getDepartmentItemsBody(orderData, "food") : "";
    const drinksBody = hasDrinks ? getDepartmentItemsBody(orderData, "drinks") : "";

    const usersSnap = await get(usersRestoran());
    if (!usersSnap.exists()) return;

    const sentFoodTokens = new Set();
    const sentDrinkTokens = new Set();
    const requests = [];

    usersSnap.forEach((userSnap) => {
      const val = userSnap.val() || {};
      const titula = val.titula;
      const token = typeof val.fcmToken === "string" ? val.fcmToken.trim() : "";
      if (!token) return;

      if (hasFood && titula === "Kuhinja" && !sentFoodTokens.has(token)) {
        sentFoodTokens.add(token);
        requests.push(
          fetch(FCM_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              token,
              title,
              body: foodBody,
              type: "new_order",
              orderId: orderData.orderId,
              department: "food",
            }),
          }).catch(() => {})
        );
      } else if (hasDrinks && titula === "Sank" && !sentDrinkTokens.has(token)) {
        sentDrinkTokens.add(token);
        requests.push(
          fetch(FCM_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              token,
              title,
              body: drinksBody,
              type: "new_order",
              orderId: orderData.orderId,
              department: "drinks",
            }),
          }).catch(() => {})
        );
      }
    });

    await Promise.allSettled(requests);
  } catch (err) {
    console.warn("NEW_ORDER_PUSH_ERROR", err);
  }
};

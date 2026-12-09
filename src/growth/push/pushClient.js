import Axios from "../../utils/Axios";

export const pushSupported = () => typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

const b64ToBytes = (s) => {
  const pad = "=".repeat((4 - (s.length % 4)) % 4);
  const raw = atob((s + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
};

export async function registerWorker() {
  const reg = await navigator.serviceWorker.register("/sw.js");
  await navigator.serviceWorker.ready;
  return reg;
}

export async function subscribeBrowser(reg) {
  const { data } = await Axios.get("/push/public-key", { timeout: 8000 });
  if (!data?.publicKey) throw new Error("no key");
  const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(data.publicKey) }));
  await Axios.post("/push/subscribe", { subscription: sub.toJSON() }, { timeout: 8000 });
  return sub;
}

export async function currentSubscription() {
  if (!pushSupported()) return null;
  const reg = await navigator.serviceWorker.getRegistration("/sw.js");
  return reg ? reg.pushManager.getSubscription() : null;
}

export async function unsubscribeBrowser() {
  const sub = await currentSubscription();
  if (!sub) return;
  await Axios.post("/push/unsubscribe", { endpoint: sub.endpoint }, { timeout: 8000 }).catch(() => {});
  await sub.unsubscribe().catch(() => {});
}

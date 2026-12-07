import React, { useState, useEffect } from 'react';
import { getMyWallet, addWalletFunds, claimReferralCode, claimSignupBonus } from '../services/walletWishlistApi';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Axios from '../utils/Axios';

export default function WalletPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [walletData, setWalletData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [topUpLoading, setTopUpLoading] = useState(false);
  const [referralInput, setReferralInput] = useState('');
  const [referralLoading, setReferralLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });

  const [bonusLoading, setBonusLoading] = useState(false);
  const [bonusClaimed, setBonusClaimed] = useState(false);
  const signupBonus = Number(walletData?.config?.signupBonus || 0);
  const bonusGranted = bonusClaimed || !!(walletData?.signupBonusGranted ?? walletData?.config?.signupBonusGranted ?? walletData?.wallet?.signupBonusGranted);

  const handleClaimBonus = async () => {
    try {
      setBonusLoading(true);
      const r = await claimSignupBonus();
      setMsg({ text: r?.message || 'Signup bonus added to your wallet', type: 'success' });
      setBonusClaimed(true);
      await fetchWallet();
    } catch (err) {
      const st = err?.response?.status;
      if (st === 400 || st === 409) setBonusClaimed(true);
      setMsg({ text: st && st < 500 && err?.response?.data?.message ? err.response.data.message : 'Could not claim the bonus', type: 'error' });
    } finally {
      setBonusLoading(false);
    }
  };

  const fetchWallet = async () => {
    try {
      setLoading(true);
      const res = await getMyWallet();
      if (res?.success) {
        setWalletData({ ...res.data, config: res.config });
      }
    } catch (err) {
      console.error("Error fetching wallet:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/signin?redirect=/wallet');
    } else {
      fetchWallet();
    }
  }, [user]);

  const handleTopUp = async (e) => {
    e.preventDefault();
    if (topUpLoading) return;
    const num = Number(topUpAmount);
    if (!Number.isFinite(num) || num < 10 || num > 100000) {
      setMsg({ text: 'Please enter an amount between ₹10 and ₹1,00,000', type: 'error' });
      return;
    }
    if (!window.Razorpay) {
      setMsg({ text: 'Payment gateway is still loading. Please try again in a moment.', type: 'error' });
      return;
    }

    setTopUpLoading(true);
    setMsg({ text: '', type: '' });
    let opened = false;
    try {
      const orderRes = await Axios.post('/wallet/create-topup-order', { amount: Math.round(num) });
      const order = orderRes.data;
      if (!order?.success || !order.orderId || !order.key) {
        throw new Error('bad-order');
      }

      const rzp = new window.Razorpay({
        key: order.key,
        amount: order.amount,
        currency: order.currency || 'INR',
        order_id: order.orderId,
        name: 'Wallet Top-Up',
        description: `Adding ₹${Math.round(num)} to your wallet`,
        handler: async (response) => {
          try {
            const creditRes = await addWalletFunds({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            if (creditRes?.success) {
              if (creditRes.data) setWalletData(creditRes.data);
              else await fetchWallet();
              setTopUpAmount('');
              const credited = Number(creditRes.credited ?? creditRes.amount ?? creditRes.data?.lastCredit ?? Math.round(num));
              setMsg({ text: `₹${credited} added to your wallet.`, type: 'success' });
            } else {
              setMsg({ text: 'We received your payment but could not confirm the credit yet. Please refresh, or contact support with your payment id ' + (response.razorpay_payment_id || '') + '.', type: 'error' });
            }
          } catch (verifyErr) {
            const st = verifyErr?.response?.status;
            setMsg({
              text: st && st < 500 && verifyErr.response?.data?.message
                ? verifyErr.response.data.message
                : 'We could not confirm your payment yet. If money was deducted it will be credited shortly; otherwise contact support' + (response.razorpay_payment_id ? ' with payment id ' + response.razorpay_payment_id : '') + '.',
              type: 'error',
            });
          } finally {
            setTopUpLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setTopUpLoading(false);
            setMsg({ text: 'Payment window closed. No money was added.', type: 'error' });
          },
        },
        prefill: {
          name: user?.userName || '',
          email: user?.email || '',
          contact: user?.phoneNumber || '',
        },
        theme: { color: '#dc2626' },
      });
      rzp.on?.('payment.failed', (resp) => {
        setTopUpLoading(false);
        setMsg({ text: resp?.error?.description || 'Payment failed. Please try again.', type: 'error' });
      });
      opened = true;
      rzp.open();
    } catch (err) {
      const st = err?.response?.status;
      const m = err?.response?.data?.message;
      setMsg({ text: st && st < 500 && m ? m : 'Could not start the payment. Please try again.', type: 'error' });
    } finally {
      if (!opened) setTopUpLoading(false);
    }
  };

  const handleClaimReferral = async (e) => {
    e.preventDefault();
    if (!referralInput.trim()) return;
    try {
      setReferralLoading(true);
      setMsg({ text: '', type: '' });
      const res = await claimReferralCode(referralInput.trim());
      if (res?.success) {
        setWalletData({ ...res.data, config: res.config });
        setReferralInput('');
        setMsg({ text: res.message, type: 'success' });
      }
    } catch (err) {
      setMsg({ text: err.response?.status < 500 && err.response?.data?.message ? err.response.data.message : 'Invalid or already used referral code', type: 'error' });
    } finally {
      setReferralLoading(false);
    }
  };

  const copyReferralCode = () => {
    if (walletData?.referralCode) {
      navigator.clipboard.writeText(walletData.referralCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return <div className="shell section min-h-[60vh]" aria-busy="true"><div className="h-28 animate-pulse bg-primary-50" /></div>;
  }

  const reward = Number(walletData?.config?.referralRewardAmount || 0);
  const field = "h-12 w-full border border-brand-text/25 bg-white px-4 text-base outline-none focus:border-accent";
  const SOURCE = { RAZORPAY: "Top-up", REFERRAL: "Referral", ORDER_PAYMENT: "Order" };

  return (
    <div className="shell min-h-[70vh] max-w-3xl pb-14 pt-6 md:pt-12">
      <h1 className="title">Wallet</h1>
      <div className="mt-5 border-y border-brand-text/10 py-6">
        <p className="text-sm text-brand-text/55">Balance</p>
        <p className="mt-1 font-serif text-5xl">₹{(walletData?.balance || 0).toLocaleString("en-IN")}</p>
        {signupBonus > 0 && !bonusGranted && (
          <button type="button" onClick={handleClaimBonus} disabled={bonusLoading} className="btn btn-line mt-4 disabled:opacity-60">
            {bonusLoading ? "Claiming…" : `Claim ₹${signupBonus} signup bonus`}
          </button>
        )}
      </div>

      {msg.text && (
        <p role="status" className={`mt-4 border-l-2 px-4 py-3 text-sm ${msg.type === "success" ? "border-emerald-700 bg-emerald-50 text-emerald-800" : "border-rose-700 bg-rose-50 text-rose-800"}`}>{msg.text}</p>
      )}

      <form onSubmit={handleTopUp} className="mt-8">
        <h2 className="text-2xl">Add money</h2>
        <label htmlFor="wallet-amount" className="mt-3 block text-sm">Amount in rupees</label>
        <input id="wallet-amount" type="number" min="1" inputMode="numeric" value={topUpAmount} onChange={(e) => setTopUpAmount(e.target.value)} className={`mt-1.5 ${field}`} />
        <div className="mt-2 grid grid-cols-3 gap-2">
          {[500, 2000, 5000].map((amt) => (
            <button key={amt} type="button" onClick={() => setTopUpAmount(String(amt))} className="min-h-11 cursor-pointer border border-brand-text/20 text-sm hover:border-accent">₹{amt}</button>
          ))}
        </div>
        <button type="submit" disabled={topUpLoading} className="btn btn-solid mt-3 w-full disabled:opacity-50">{topUpLoading ? "Opening payment…" : "Add money"}</button>
      </form>

      <section className="mt-10 border-t border-brand-text/10 pt-8">
        <h2 className="text-2xl">Invite a friend</h2>
        <p className="lede mt-2">{reward > 0 ? `You both get ₹${reward} after their first order.` : "Share your code with a friend."}</p>
        <div className="mt-3 flex items-center justify-between gap-3 border border-dashed border-brand-text/30 pl-4">
          <span className="font-mono text-sm tracking-wider">{walletData?.referralCode || "…"}</span>
          <button type="button" onClick={copyReferralCode} className="min-h-12 cursor-pointer px-4 text-sm underline underline-offset-4">{copied ? "Copied" : "Copy"}</button>
        </div>
        <form onSubmit={handleClaimReferral} className="mt-4">
          <label htmlFor="wallet-code" className="block text-sm">Have a friend&apos;s code?</label>
          <div className="mt-1.5 flex gap-2">
            <input id="wallet-code" type="text" value={referralInput} onChange={(e) => setReferralInput(e.target.value)} className={`uppercase ${field}`} />
            <button type="submit" disabled={referralLoading} className="btn btn-line shrink-0 px-5 disabled:opacity-50">Apply</button>
          </div>
        </form>
      </section>

      <section className="mt-10 border-t border-brand-text/10 pt-8">
        <h2 className="text-2xl">History</h2>
        {!walletData?.transactions?.length ? (
          <p className="lede mt-2">No transactions yet.</p>
        ) : (
          <ul className="mt-2 divide-y divide-brand-text/10">
            {walletData.transactions.map((tx, idx) => (
              <li key={idx} className="flex justify-between gap-4 py-4">
                <div className="min-w-0">
                  <p className="text-sm">{tx.description}</p>
                  <p className="mt-1 break-all text-xs text-brand-text/55">
                    {[SOURCE[tx.source], new Date(tx.createdAt || Date.now()).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }), tx.paymentId].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <span className={`shrink-0 text-sm font-medium ${tx.type === "CREDIT" ? "text-emerald-700" : ""}`}>{tx.type === "CREDIT" ? "+" : "−"}₹{tx.amount?.toLocaleString("en-IN")}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

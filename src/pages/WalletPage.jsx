import React, { useState, useEffect } from 'react';
import { Wallet, PlusCircle, ArrowUpRight, ArrowDownLeft, RefreshCw, ShieldCheck, CreditCard, Share2, Copy, Check } from 'lucide-react';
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
        setWalletData(res.data);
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
        theme: { color: '#E80071' },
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
        setWalletData(res.data);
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
    return (
      <div className="min-h-[65vh] py-12 flex justify-center items-center bg-brand-bg">
        <div className="flex items-center gap-2.5 text-primary-700 text-sm font-medium">
          <RefreshCw className="animate-spin text-primary-600" size={18} />
          Loading Wallet...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[75vh] py-6 sm:py-10 pb-24 md:pb-14 bg-brand-bg">
      <div className="celora-container max-w-5xl">
        
        {/* Banner */}
        <div className="bg-surface-plum text-white rounded-2xl p-6 sm:p-8 shadow-lg mb-7 border border-white/10 relative overflow-hidden">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/10 text-secondary-300 text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full mb-3 border border-white/15">
                <ShieldCheck size={13} /> Celora Wallet
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-medium text-white">My Wallet &amp; Referral Earnings</h1>
              {signupBonus > 0 && !bonusGranted && (
                <button type="button" onClick={handleClaimBonus} disabled={bonusLoading} className="mt-3 rounded-full bg-secondary-400 hover:bg-secondary-300 px-4 py-2 text-xs font-semibold text-surface-plum transition-colors disabled:opacity-60">
                  {bonusLoading ? 'Claiming...' : `Claim ₹${signupBonus} signup bonus`}
                </button>
              )}
              <p className="text-white/75 text-sm mt-1.5">Instant Razorpay Top-Up &amp; ₹250 Fixed Reward per Friend Referral.</p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm p-5 rounded-xl border border-white/15 min-w-[210px] w-full md:w-auto">
              <span className="text-[11px] text-white/70 font-medium uppercase tracking-wider block mb-1">Available Balance</span>
              <div className="text-3xl font-semibold text-secondary-300 tabular-nums">
                ₹{walletData?.balance?.toLocaleString() || 0}
              </div>
            </div>
          </div>
        </div>

        {msg.text && (
          <div className={`p-4 rounded-xl mb-6 text-sm font-medium border ${msg.type === 'success' ? 'bg-success-bg text-success-text border-success-border' : 'bg-danger-bg text-danger-text border-danger-border'}`}>
            {msg.text}
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          
          {/* Left Column: Top-up & Refer */}
          <div className="space-y-6">
            
            {/* Razorpay Top-up Form */}
            <div className="celora-card p-5 sm:p-6">
              <h2 className="font-serif text-xl font-medium text-brand-text mb-3 flex items-center gap-2">
                <PlusCircle className="text-primary-600" size={18} /> Top-Up via Razorpay
              </h2>
              <form onSubmit={handleTopUp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary mb-1.5">Enter Amount (₹)</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted font-semibold text-sm">₹</span>
                    <input
                      type="number"
                      min="1"
                      placeholder="e.g. 2000"
                      value={topUpAmount}
                      onChange={(e) => setTopUpAmount(e.target.value)}
                      className="celora-input !pl-8 font-medium text-sm"
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  {[500, 2000, 5000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setTopUpAmount(amt.toString())}
                      className="flex-1 py-1.5 bg-surface-muted/60 hover:bg-primary-50 text-brand-text hover:text-primary-700 rounded-lg text-xs font-medium border border-border transition-colors"
                    >
                      +₹{amt}
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={topUpLoading}
                  className="w-full celora-btn-primary py-3 text-xs uppercase tracking-wider"
                >
                  {topUpLoading ? <RefreshCw className="animate-spin" size={15} /> : <CreditCard size={15} />}
                  Pay via Razorpay
                </button>
              </form>
            </div>

            {/* Refer & Earn Widget */}
            <div className="bg-surface-plum text-white p-5 sm:p-6 rounded-2xl border border-white/10 shadow-sm">
              <h2 className="font-serif text-xl font-medium mb-1 flex items-center gap-2 text-secondary-300">
                <Share2 size={17} /> Refer &amp; Earn ₹250
              </h2>
              <p className="text-xs text-white/75 mb-4 leading-relaxed">Share your code. When a friend signs up &amp; claims it, both receive ₹250 wallet credit.</p>

              <div className="bg-black/25 px-3.5 py-2.5 rounded-xl border border-white/15 flex items-center justify-between mb-4">
                <span className="font-mono font-semibold tracking-wider text-secondary-300 text-sm">
                  {walletData?.referralCode || '...'}
                </span>
                <button
                  onClick={copyReferralCode}
                  className="p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition"
                  title="Copy Referral Code"
                  aria-label="Copy referral code"
                >
                  {copied ? <Check size={15} className="text-secondary-300" /> : <Copy size={15} />}
                </button>
              </div>

              {/* Redeem Friend's Code */}
              <form onSubmit={handleClaimReferral} className="space-y-2">
                <label className="block text-[11px] text-white/75 uppercase tracking-wider font-semibold">Have a Referral Code?</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter Code"
                    value={referralInput}
                    onChange={(e) => setReferralInput(e.target.value)}
                    className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-black/25 border border-white/15 text-white placeholder:text-white/40 text-xs uppercase focus:outline-none focus:border-secondary-400 font-mono"
                  />
                  <button
                    type="submit"
                    disabled={referralLoading}
                    className="px-4 py-2 bg-secondary-400 hover:bg-secondary-300 text-surface-plum font-semibold text-xs rounded-lg transition disabled:opacity-50 shrink-0"
                  >
                    Claim
                  </button>
                </div>
              </form>
            </div>

          </div>

          {/* Right Column: Detailed Transactions Ledger */}
          <div className="md:col-span-2 celora-card p-5 sm:p-6">
            <h2 className="font-serif text-xl font-medium text-brand-text mb-4 flex items-center gap-2">
              <Wallet className="text-primary-600" size={19} /> Transaction History
            </h2>

            {walletData?.transactions?.length === 0 ? (
              <div className="text-center py-12 text-text-muted text-sm">
                No wallet transactions recorded yet.
              </div>
            ) : (
              <div className="divide-y divide-border max-h-[460px] overflow-y-auto pr-1">
                {walletData?.transactions?.map((tx, idx) => (
                  <div key={idx} className="py-3.5 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-xl mt-0.5 border ${tx.type === 'CREDIT' ? 'bg-success-bg text-success-text border-success-border' : 'bg-danger-bg text-danger-text border-danger-border'}`}>
                        {tx.type === 'CREDIT' ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-brand-text">{tx.description}</p>
                        
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-surface-muted text-text-secondary border border-border">
                            {tx.source}
                          </span>

                          {tx.paymentId && (
                            <span className="text-[11px] font-mono text-text-muted">
                              Ref: {tx.paymentId}
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-text-muted mt-1">
                          {new Date(tx.createdAt || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>

                    <span className={`text-sm font-semibold whitespace-nowrap tabular-nums ${tx.type === 'CREDIT' ? 'text-success-text' : 'text-danger-text'}`}>
                      {tx.type === 'CREDIT' ? '+' : '-'}₹{tx.amount?.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}

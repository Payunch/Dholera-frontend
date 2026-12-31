"use client";

import React, { useEffect, useState, useRef } from 'react';
import { X, Loader2, CheckCircle2, Phone, User, ArrowRight } from 'lucide-react';
import { useLead } from '@/providers/LeadProvider';
import { useLanguage } from '@/providers/LanguageProvider';
import { apiClient } from '@/lib/api';
import { SplitLogo } from '@/components/common/DynamicImages';
import Link from 'next/link';
import { auth } from "@/lib/firebase";
import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";

const sanitizeDigits = (value, maxLength) => value.replace(/\D/g, '').slice(0, maxLength);
const validateName = (name) => name.trim().length >= 2;
// Relaxed regex to allow US Meta test numbers (10 to 15 digits)
const validatePhone = (phone) => /^\d{10,15}$/.test(phone);



export const LeadPopup = ({ 
  sessionId, 
  fingerprint, 
  compulsory = false, 
  onSuccess,
  onClose,
  title,
  subtitle,
  showCountdown = false
}) => {
  const { loginLead, verifiedLead } = useLead();
  const { lang, setLang, t } = useLanguage();
  const [open, setOpen] = useState(true);
  const [name, setName] = useState('Verified Visitor');
  const [phone, setPhone] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState('details');
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    let endTime = localStorage.getItem('dholera_offer_end');
    if (!endTime) {
      const target = new Date();
      target.setDate(target.getDate() + 10);
      endTime = target.getTime().toString();
      localStorage.setItem('dholera_offer_end', endTime);
    }

    const updateTimer = () => {
      const now = new Date().getTime();
      const distance = parseInt(endTime, 10) - now;
      
      if (distance < 0) {
        setTimeLeft({ d: 0, h: 0, m: 0, s: 0 });
        return;
      }

      setTimeLeft({
        d: Math.floor(distance / (1000 * 60 * 60 * 24)),
        h: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        m: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        s: Math.floor((distance % (1000 * 60)) / 1000)
      });
    };

    updateTimer(); // Initialize immediately so no 1-second delay
    const timer = setInterval(updateTimer, 1000);

    return () => clearInterval(timer);
  }, []);

  // Auto-close on verifiedLead availability
  const effectiveStep = verifiedLead ? 'success' : step;

  useEffect(() => {
    if (verifiedLead) {
      const timer = setTimeout(() => {
        setOpen(false);
        if (onClose) onClose();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [verifiedLead, onClose]);

  const handleDirectSubmit = async (e) => {
    e.preventDefault();
    const rawDigits = phone.replace(/\D/g, '');
    const cleanPhone = rawDigits.length > 10 ? rawDigits : sanitizeDigits(phone, 10);

    if (!validatePhone(cleanPhone)) return setError(t('err_phone') || 'Please enter a valid 10-digit mobile number.');
    if (!agreedToTerms) return setError(t('err_terms') || 'You must agree to the terms and privacy policy.');

    setLoading(true);
    setError('');

    try {
      const normalizedPhone = sanitizeDigits(cleanPhone, 10);
      const utmSource = typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('utm_source') || sessionStorage.getItem('dholera_utm_source') || 'organic'
        : 'organic';

      const res = await apiClient.post('/leads/verify-otp', {
        name: name.trim(),
        phone: normalizedPhone,
        firebaseToken: '',
        sessionId,
        browserFingerprint: fingerprint,
        preferred_language: lang,
        utm_source: utmSource
      });

      if (res.data.lead_token) {
        loginLead({ ...res.data, token: res.data.lead_token });
      }

      if (typeof window !== "undefined" && (window).gtag) {
        (window).gtag('set', 'user_data', {
          phone_number: '+91' + normalizedPhone
        });
        (window).gtag('event', 'conversion', {
          'send_to': (process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || 'AW-123456789') + '/' + (process.env.NEXT_PUBLIC_GOOGLE_CONVERSION_LABEL || 'YOUR_LABEL')
        });
      }

      setStep('success');
      setOpen(false);
      if (onSuccess) onSuccess(res.data);
    } catch (err) {
      console.error('Failed to save mobile number:', err);
      setError(err.response?.data?.error || err.message || 'Unable to verify number. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/80 backdrop-blur-lg p-4 animate-in fade-in duration-500">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-[2.5rem] bg-white/10 dark:bg-slate-950/20 backdrop-blur-2xl shadow-2xl border border-white/20 dark:border-slate-800/60 animate-in zoom-in-95 duration-300">
        {!compulsory && (
          <button 
            onClick={() => {
              setOpen(false);
              if (onClose) onClose();
            }} 
            className="absolute right-6 top-6 text-white/60 hover:text-white dark:text-white/60 dark:hover:text-white transition-all z-20"
          >
            <X className="h-5 w-5" />
          </button>
        )}
        
        <div className="p-8 md:p-10 flex flex-col md:flex-row items-center gap-8 md:gap-12">
          
          {/* Left Column */}
          <div className="flex-1 w-full text-center md:text-left flex flex-col justify-center">
            <div className="flex justify-center md:justify-start mb-6 md:mb-10 brightness-0 invert">
              <SplitLogo height={42} isFull={true} />
            </div>
            
            <div>
              {effectiveStep === 'details' && (compulsory || showCountdown) && (
                <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/50 bg-orange-500/20 px-4 py-1.5 text-[9px] font-black uppercase tracking-[0.2em] text-[#FF7A00] mb-6 animate-pulse shadow-[0_0_15px_rgba(255,122,0,0.3)]">
                  {t('exclusive_10_day_offer')}
                </div>
              )}
              <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-white mb-3">
                {effectiveStep === 'success' ? t('access_granted') || 'Access Granted' : (effectiveStep === 'otp' ? t('verify_code') : (title || t('start_here')))}
              </h2>
              <p className="text-[10px] md:text-xs font-bold text-slate-300 dark:text-slate-400 uppercase tracking-widest leading-relaxed">
                {effectiveStep === 'otp' ? t('enter_verification_code') : (subtitle || t('verify_desc'))}
              </p>
              
              {effectiveStep === 'details' && (compulsory || showCountdown) && timeLeft && (
                <>
                  <div className="mt-8 flex justify-center md:justify-start gap-3">
                    {[
                      { label: 'Days', value: timeLeft.d },
                      { label: 'Hours', value: timeLeft.h },
                      { label: 'Mins', value: timeLeft.m },
                      { label: 'Secs', value: timeLeft.s }
                    ].map((unit, i) => (
                      <div key={i} className="flex flex-col items-center justify-center bg-white/5 border border-white/10 rounded-2xl w-14 h-14 md:w-16 md:h-16 backdrop-blur-md shadow-lg">
                        <span className="text-lg md:text-xl font-black text-white">{String(unit.value).padStart(2, '0')}</span>
                        <span className="text-[8px] md:text-[9px] uppercase tracking-widest text-slate-400 font-bold mt-1">{unit.label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 inline-flex justify-center md:justify-start">
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 font-bold text-[10px] md:text-xs px-3 py-2 rounded-lg tracking-wide text-center md:text-left">
                      {(t('paid_warning') || 'After {days} days, viewing will require a paid subscription.').replace('{days}', timeLeft.d.toString())}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right Column */}
          <div className="flex-1 w-full bg-white/5 dark:bg-slate-950/40 p-6 md:p-8 rounded-[2rem] border border-white/10 dark:border-slate-800/60 relative">
            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-200 mb-6 text-center animate-in slide-in-from-top-2">
                <span className="text-[10px] font-bold uppercase tracking-tight">{error}</span>
              </div>
            )}

          {effectiveStep === 'details' && (
            <form onSubmit={handleDirectSubmit} className="space-y-4">
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  type="tel" 
                  placeholder={t('mobile_number') || 'Mobile Number'} 
                  required
                  autoFocus
                  autoComplete="off"
                  className="w-full rounded-2xl border-2 border-white/10 dark:border-slate-800 bg-white/5 dark:bg-slate-950/40 py-5 pl-12 pr-4 font-black uppercase tracking-widest text-[10px] outline-none focus:border-orange-500 focus:bg-white/10 dark:focus:bg-slate-900/40 transition-all text-white dark:text-white placeholder:text-slate-400"
                  value={phone} 
                  onChange={(e) => setPhone(sanitizeDigits(e.target.value, 10))}
                />
              </div>

              <div className="flex items-start gap-3 pt-2">
                <input
                  type="checkbox"
                  id="terms"
                  className="mt-1 h-4 w-4 rounded border-white/20 bg-transparent text-[#FF7A00] focus:ring-[#FF7A00] cursor-pointer"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                />
                <label htmlFor="terms" className="text-[10px] font-bold text-slate-300 leading-relaxed cursor-pointer uppercase tracking-tight">
                  {t('terms_agree') || 'I agree to the'} <Link href="/terms-and-conditions" className="text-[#FF7A00] font-black">{t('terms') || 'Terms'}</Link> {t('and') || 'and'} <Link href="/privacy-policy" className="text-[#FF7A00] font-black">{t('privacy') || 'Privacy Policy'}</Link>.
                </label>
              </div>
              
              <button 
                disabled={loading} 
                className="mt-2 w-full h-14 rounded-2xl bg-[#FF7A00] hover:bg-orange-600 disabled:bg-slate-700 text-white font-black uppercase tracking-widest text-[10px] transition-all shadow-xl shadow-orange-600/10 flex items-center justify-center gap-3 active:scale-95 group"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    Enter <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          )}

          {effectiveStep === 'success' && (
            <div className="flex flex-col items-center py-6 space-y-6 animate-in fade-in zoom-in-90 duration-500">
              <div className="h-24 w-24 rounded-full bg-green-500/10 dark:bg-green-950/30 flex items-center justify-center text-green-400 border border-green-500/20">
                <CheckCircle2 className="h-12 w-12" />
              </div>
              <p className="text-sm font-black uppercase tracking-[0.2em] text-white">{t('access_granted') || 'Access Granted'}</p>
            </div>
          )}
          </div>
        </div>
      </div>
      <div id="recaptcha-container"></div>
    </div>
  );
};

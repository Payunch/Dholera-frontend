import React from 'react';
import Link from 'next/link';

export default function PrivacyPolicy() {
 return (
 <div className="bg-white dark:bg-[#020617] text-slate-900 dark:text-slate-100 transition-colors duration-300 min-h-screen pt-24 pb-32 w-full overflow-x-hidden dark:bg-slate-900">
 <div className="max-w-4xl mx-auto px-4 md:px-8">
 <h1 className="text-4xl font-black mb-6 uppercase tracking-tight text-slate-900 dark:text-white">Privacy Policy</h1>
 <p className="mb-10 text-sm font-bold tracking-widest text-slate-500 uppercase">Last updated December 1, 2026</p>
 
 <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 md:p-12 shadow-xl border border-slate-100 dark:border-slate-800 space-y-12">
 <section>
 <h2 className="text-2xl font-black uppercase mb-4 text-slate-900 dark:text-white">1. Information We Collect</h2>
 <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-lg">
 When you submit an inquiry, schedule a site visit, or verify your number to access planning maps and guides, we collect your name, 10-digit mobile number, optional email address, preferred language, and inquiry notes. We also record technical session metadata (such as pages viewed, campaign UTM parameters, and a non-sensitive browser session identifier) to remember returning visitors and improve site reliability.
 </p>
 </section>

 <section>
 <h2 className="text-2xl font-black uppercase mb-4 text-slate-900 dark:text-white">2. How We Use Your Information (Advisory &amp; CRM)</h2>
 <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-lg">
 We use your contact details strictly for internal advisory, Customer Relationship Management (CRM), coordinating requested Dholera SIR site visits, and sending requested planning maps or updates via WhatsApp, phone, or email. We do not sell or rent your personal data to third-party marketing agencies or unauthorized brokers.
 </p>
 </section>

 <section>
 <h2 className="text-2xl font-black uppercase mb-4 text-slate-900 dark:text-white">2.1 Data Retention &amp; Purging</h2>
 <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-lg">
 We retain inquiry and CRM records only as long as necessary to fulfill your request or comply with legal obligations. Test records, inactive entries, and stale session data are periodically purged to minimize exposure.
 </p>
 </section>

 <section>
 <h2 className="text-2xl font-black uppercase mb-4 text-slate-900 dark:text-white">3. Security Safeguards</h2>
 <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-lg">
 All traffic between your browser and our servers is encrypted using HTTPS (TLS/SSL) with HTTP Strict Transport Security (HSTS). Administrative access is protected by multi-factor authentication, HttpOnly session cookies, CSRF tokens, input sanitization, and API rate limiting. No online land-sale payments or banking card numbers are collected on this website.
 </p>
 </section>

  <section>
  <h2 className="text-2xl font-black uppercase mb-4 text-slate-900 dark:text-white">4. Cookies, Web Analytics &amp; Advertising</h2>
  <div className="space-y-4 text-slate-600 dark:text-slate-300 leading-relaxed text-lg">
  <p>
  We use Google Tag Manager, Google Analytics 4, Microsoft Clarity, Meta Pixel, and Google Ads (including Enhanced Conversions using hashed contact identifiers where submitted) to measure page performance, campaign attribution, and site usability.
  </p>
  <p>
  Third-party vendors, including Google (AdSense), use cookies to serve ads based on a user&apos;s prior visits to this website or other websites. You can manage or withdraw your analytics and ad cookie consent at any time using the <strong>Cookie settings</strong> button in the website footer.
  </p>
  <p>
  You may also opt out of personalized advertising by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" className="text-orange-600 hover:text-orange-500 underline">Google Ads Settings</a> or <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" className="text-orange-600 hover:text-orange-500 underline">www.aboutads.info</a>.
  </p>
  </div>
  </section>

  <section>
  <h2 className="text-2xl font-black uppercase mb-4 text-slate-900 dark:text-white">5. Your Rights (DPDP Act, 2023) &amp; Contact</h2>
  <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-lg">
  Under India&apos;s Digital Personal Data Protection (DPDP) Act, 2023, you have the right to request access to, correction of, or erasure of your personal inquiry data, and to withdraw consent for follow-up communications at any time. To exercise these rights or ask questions, contact our team at <a href="mailto:support@dholeraplatform.com" className="text-orange-600 hover:text-orange-500 underline">support@dholeraplatform.com</a> or visit our <Link href="/contact" className="text-orange-600 hover:text-orange-500 underline">Contact page</Link>.
  </p>
  </section>

  <section>
  <h2 className="text-2xl font-black uppercase mb-4 text-slate-900 dark:text-white">6. Law Enforcement &amp; Compliance</h2>
  <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-lg">
  We may disclose information where required by applicable law, court order, or valid government/law-enforcement request, or when necessary to protect the rights, safety, and security of our users and platform.
  </p>
  </section>
  </div>
  </div>
  </div>
 );
}

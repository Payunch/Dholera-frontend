"use client";

import React, { useState, useEffect, useCallback } from 'react';
import {
  Mail,
  Send,
  Users,
  Smartphone,
  Ban,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  FlaskConical
} from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';
import { fetchCsrfToken } from '@/utils/csrf';

const APP_EARLY_ACCESS_TEMPLATE = `<h2>Get All 7 Daily Dholera Updates 30 Minutes Early Inside Our App</h2>
<p>Hello,</p>
<p>Want Dholera Airport, Semiconductor Fab, TP 1–6 Map &amp; NA Plot news <strong>30 minutes before it hits our website</strong>?</p>
<p>Install the latest <strong>Dholera Platform App (v1.0.5+8)</strong> — now lighter &amp; faster (30.6–36.7 MB split Android APKs, plus instant iPhone Safari &amp; Windows Desktop App support):</p>
<ul>
  <li><strong>7 Daily Briefings (6 AM – 6 PM IST):</strong> Delivered inside the App 30 mins early.</li>
  <li><strong>Interactive 3D Plot Maps &amp; TP Archives:</strong> Instant access to verified DSIRDA releases.</li>
  <li><strong>Direct Site-Visit &amp; Rate Alerts:</strong> Zero clutter, real-time notifications.</li>
</ul>
<p style="margin: 24px 0;">
  <a href="https://www.dholeraplatform.com/download" style="background-color:#FF7A00;color:#ffffff;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:bold;display:inline-block;">Download Latest App (v1.0.5+8) →</a>
</p>
<p>Or visit <a href="https://www.dholeraplatform.com/download">https://www.dholeraplatform.com/download</a> for Android, iPhone &amp; Windows options.</p>`;

const DEFAULT_TEMPLATE = `<h2>Dholera SIR Monthly Infrastructure &amp; TP Update</h2>
<p>Hello,</p>
<p>Here is the latest verified update on Dholera Special Investment Region — including Expressway, International Airport, and Town Planning (TP 1 to TP 6) progress.</p>
<p><a href="https://www.dholeraplatform.com/tp-maps">Explore Verified TP1–TP6 Maps</a></p>
<p>Need a direct site visit or plot verification? <a href="https://www.dholeraplatform.com/contact">Request Advisory Call</a>.</p>`;

const CAMPAIGN_PRESETS = [
  {
    id: 'app_early_access',
    label: '📲 App-First Early Access & Latest APK (v1.0.5+8)',
    subject: 'Get All 7 Daily Dholera News 30 Mins Early — Download Latest App (v1.0.5+8)',
    previewText: 'Read breaking Dholera Airport, TP Maps & NA Plot briefings 30 minutes before the website.',
    utmCampaign: 'dholera_app_early_access_v105',
    bodyHtml: APP_EARLY_ACCESS_TEMPLATE,
  },
  {
    id: 'monthly_tp',
    label: '🗺️ Monthly Infrastructure & TP Update',
    subject: 'Dholera SIR Infrastructure & TP Map Update',
    previewText: 'Latest verified Dholera SIR milestones and planning updates.',
    utmCampaign: 'dholera_monthly_update',
    bodyHtml: DEFAULT_TEMPLATE,
  },
];

export const EmailMarketingPanel = () => {
  const [audience, setAudience] = useState({
    counts: { all: 0, leads: 0, app_users: 0, unsubscribed: 0 },
    preview: [],
  });
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  const [segment, setSegment] = useState('all');
  const [subject, setSubject] = useState('Dholera SIR Infrastructure & TP Map Update');
  const [previewText, setPreviewText] = useState('Latest verified Dholera SIR milestones and planning updates.');
  const [utmCampaign, setUtmCampaign] = useState('dholera_monthly_update');
  const [bodyHtml, setBodyHtml] = useState(DEFAULT_TEMPLATE);
  const [testEmail, setTestEmail] = useState('');

  const [sendingTest, setSendingTest] = useState(false);
  const [sendingCampaign, setSendingCampaign] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [audRes, campRes] = await Promise.all([
        fetch(`${API_BASE_URL}/email-marketing/audience`, { credentials: 'include' }),
        fetch(`${API_BASE_URL}/email-marketing/campaigns`, { credentials: 'include' }),
      ]);
      const audData = await audRes.json();
      const campData = await campRes.json();
      if (audData.success) {
        setAudience({ counts: audData.counts, preview: audData.preview || [] });
      }
      if (campData.success) {
        setCampaigns(campData.campaigns || []);
      }
    } catch (err) {
      console.error('Failed to load mail marketing data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function initData() {
      try {
        const [audRes, campRes] = await Promise.all([
          fetch(`${API_BASE_URL}/email-marketing/audience`, { credentials: 'include' }),
          fetch(`${API_BASE_URL}/email-marketing/campaigns`, { credentials: 'include' }),
        ]);
        const audData = await audRes.json();
        const campData = await campRes.json();
        if (!cancelled && audData.success) {
          setAudience({ counts: audData.counts, preview: audData.preview || [] });
        }
        if (!cancelled && campData.success) {
          setCampaigns(campData.campaigns || []);
        }
      } catch (err) {
        console.error('Failed to load mail marketing data:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    initData();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSendTest = async (e) => {
    e.preventDefault();
    if (!testEmail.trim()) return;
    setFeedback(null);
    setSendingTest(true);
    try {
      const csrfToken = await fetchCsrfToken();
      const res = await fetch(`${API_BASE_URL}/email-marketing/test`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
        },
        body: JSON.stringify({
          toEmail: testEmail.trim(),
          subject,
          previewText,
          bodyHtml,
          utmCampaign,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send test email.');
      setFeedback({ type: 'success', text: `Test email sent to ${testEmail.trim()}.` });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSendingTest(false);
    }
  };

  const handleSendCampaign = async (e) => {
    e.preventDefault();
    const targetCount = audience.counts[segment] || 0;
    if (targetCount === 0) {
      setFeedback({ type: 'error', text: 'No active recipients in the selected segment.' });
      return;
    }
    if (!window.confirm(`Send this email campaign to ${targetCount} recipient(s) in "${segment}"?`)) {
      return;
    }

    setFeedback(null);
    setSendingCampaign(true);
    try {
      const csrfToken = await fetchCsrfToken();
      const res = await fetch(`${API_BASE_URL}/email-marketing/send`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
        },
        body: JSON.stringify({
          subject,
          previewText,
          bodyHtml,
          segment,
          utmCampaign,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Campaign send failed.');
      setFeedback({
        type: 'success',
        text: `Campaign sent: ${data.campaign.sent_count}/${data.campaign.total_recipients} delivered.`,
      });
      loadData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSendingCampaign(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-20">
        <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Audience Breakdown */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { key: 'all', label: 'All Subscribed', value: audience.counts.all, icon: Mail, color: 'text-orange-600' },
          { key: 'leads', label: 'Lead / Contact DB', value: audience.counts.leads, icon: Users, color: 'text-blue-600' },
          { key: 'app_users', label: 'App Users', value: audience.counts.app_users, icon: Smartphone, color: 'text-purple-600' },
          { key: 'unsubscribed', label: 'Unsubscribed', value: audience.counts.unsubscribed, icon: Ban, color: 'text-slate-500' },
        ].map((item) => (
          <div
            key={item.key}
            className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{item.label}</span>
              <item.icon className={`h-4 w-4 ${item.color}`} />
            </div>
            <div className="text-3xl font-black text-slate-900 dark:text-white">{item.value}</div>
          </div>
        ))}
      </div>

      {/* Composer */}
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 p-8 md:p-10 shadow-xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
              <Send className="h-5 w-5 text-orange-600" /> Mail Automation Composer
            </h3>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">
              Auto-deduplicates emails from Leads and App Users, injects UTM tags + click/open tracking, and includes one-click Unsubscribe.
            </p>
          </div>
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 hover:border-orange-500"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>

        {feedback && (
          <div
            className={`flex items-center gap-2 rounded-2xl border p-4 text-xs font-bold ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300'
            }`}
          >
            {feedback.type === 'success' ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
            <span>{feedback.text}</span>
          </div>
        )}

        <form onSubmit={handleSendCampaign} className="space-y-5">
          {/* 1-Click Campaign Presets */}
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-orange-200 dark:border-orange-500/30 bg-orange-50/70 dark:bg-orange-950/20 p-3">
            <span className="text-[10px] font-black uppercase tracking-widest text-orange-700 dark:text-orange-300 px-2">
              Quick Presets:
            </span>
            {CAMPAIGN_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setSubject(preset.subject);
                  setPreviewText(preset.previewText);
                  setUtmCampaign(preset.utmCampaign);
                  setBodyHtml(preset.bodyHtml);
                }}
                className="rounded-xl border border-orange-300 dark:border-orange-500/40 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-900 dark:text-white hover:border-[#FF7A00] hover:text-[#FF7A00] transition-colors cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5">
                Target Segment
              </label>
              <select
                value={segment}
                onChange={(e) => setSegment(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-xs font-bold text-slate-900 dark:text-white"
              >
                <option value="all">All Subscribed ({audience.counts.all})</option>
                <option value="leads">Lead / Contact DB ({audience.counts.leads})</option>
                <option value="app_users">App Users ({audience.counts.app_users})</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5">
                UTM Campaign Slug
              </label>
              <input
                type="text"
                required
                value={utmCampaign}
                onChange={(e) => setUtmCampaign(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-xs font-bold text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5">
                Preview Text
              </label>
              <input
                type="text"
                value={previewText}
                onChange={(e) => setPreviewText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-xs font-bold text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5">
              Email Subject
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-sm font-bold text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5">
              Email Body (HTML)
            </label>
            <textarea
              rows={8}
              required
              value={bodyHtml}
              onChange={(e) => setBodyHtml(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-2">
              <input
                type="email"
                placeholder="your-test-email@example.com"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-xs font-bold text-slate-900 dark:text-white w-64"
              />
              <button
                type="button"
                onClick={handleSendTest}
                disabled={sendingTest || !testEmail.trim()}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-3 text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 hover:border-orange-500 disabled:opacity-50"
              >
                {sendingTest ? <Loader2 className="h-4 w-4 animate-spin" /> : <FlaskConical className="h-4 w-4" />}
                Send Test
              </button>
            </div>

            <button
              type="submit"
              disabled={sendingCampaign || (audience.counts[segment] || 0) === 0}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-orange-600 hover:bg-orange-700 px-8 py-3.5 text-xs font-black uppercase tracking-widest text-white shadow-lg shadow-orange-600/20 disabled:opacity-50"
            >
              {sendingCampaign ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Send Campaign ({audience.counts[segment] || 0})
            </button>
          </div>
        </form>
      </div>

      {/* Campaign KPI History */}
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 p-8 md:p-10 shadow-xl">
        <h3 className="text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white mb-6">
          Sent Campaigns &amp; Unit 5 Email KPIs
        </h3>
        {campaigns.length === 0 ? (
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            No email campaigns sent yet. Send a test preview or your first update above.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-black uppercase tracking-widest text-slate-400">
                  <th className="pb-3">Subject</th>
                  <th className="pb-3 text-center">Segment</th>
                  <th className="pb-3 text-center">Delivered</th>
                  <th className="pb-3 text-center">Open Rate</th>
                  <th className="pb-3 text-center">CTOR</th>
                  <th className="pb-3 text-center">Bounce</th>
                  <th className="pb-3 text-right">Unsub</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {campaigns.map((c) => (
                  <tr key={c.id}>
                    <td className="py-4 font-bold text-slate-900 dark:text-white">{c.subject}</td>
                    <td className="py-4 text-center uppercase font-black text-orange-600">{c.segment}</td>
                    <td className="py-4 text-center font-semibold">
                      {c.sent_count}/{c.total_recipients} ({c.deliveryRate}%)
                    </td>
                    <td className="py-4 text-center font-semibold">{c.openRate}%</td>
                    <td className="py-4 text-center font-black text-emerald-600">{c.ctor}%</td>
                    <td className="py-4 text-center font-semibold">{c.bounceRate}%</td>
                    <td className="py-4 text-right font-semibold">{c.unsubscribeRate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

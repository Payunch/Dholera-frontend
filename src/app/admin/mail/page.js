"use client";
import React from 'react';
import { EmailMarketingPanel } from '@/features/admin/components/EmailMarketingPanel';

export default function AdminMailPage() {
  return (
    <div className="w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="mb-6">
        <h1 className="text-3xl font-black text-slate-800 dark:text-white uppercase tracking-tight">
          Mail Marketing
        </h1>
      </div>
      <EmailMarketingPanel />
    </div>
  );
}

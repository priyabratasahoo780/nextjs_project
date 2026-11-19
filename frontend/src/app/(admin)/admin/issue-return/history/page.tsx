'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { issueReturnStore } from '@/store/issue-return-store';
import { ReturnRecord } from '@/types/issue-return';
import HistoryTable from '@/components/issue-return/history-table';
import { FileTextIcon } from '@/components/ui/icons';

export default function IssueReturnHistoryPage() {
  const [returns, setReturns] = useState<ReturnRecord[]>(() => issueReturnStore.getAllReturns());

  useEffect(() => {
    const unsub = issueReturnStore.subscribe(() => setReturns(issueReturnStore.getAllReturns()));
    return () => unsub();
  }, []);

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
        <Link href="/admin/issue-return" className="hover:text-blue-600 transition">
          Issue & Return Desk
        </Link>
        <span>/</span>
        <span className="text-slate-900">Circulation History & Audit Trail</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Equipment Return Audit & Historical Records
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Complete audit trail of returned hardware batches, physical condition reports, and damage logs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold font-mono">
            {returns.length} Check-in Audit Logs
          </span>
        </div>
      </div>

      {/* History Table */}
      <HistoryTable returns={returns} />
    </div>
  );
}

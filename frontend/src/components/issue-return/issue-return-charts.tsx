'use client';

import React, { useState } from 'react';
import { IssueRecord } from '@/types/issue-return';

interface IssueReturnChartsProps {
  issues: IssueRecord[];
}

export default function IssueReturnCharts({ issues = [] }: IssueReturnChartsProps) {
  const [timeframe, setTimeframe] = useState<'monthly' | 'weekly'>('monthly');

  // 1. Dynamic Period Trend calculation from real issues
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthCounts: Record<string, { issued: number; returned: number }> = {};

  // Initialize last 5 months
  const now = new Date();
  for (let i = 4; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const mLabel = monthNames[d.getMonth()];
    monthCounts[mLabel] = { issued: 0, returned: 0 };
  }

  issues.forEach((iss) => {
    if (iss.issueDate) {
      const d = new Date(iss.issueDate);
      if (!isNaN(d.getTime())) {
        const mLabel = monthNames[d.getMonth()];
        if (monthCounts[mLabel]) {
          monthCounts[mLabel].issued += iss.issuedQuantity;
        }
      }
    }
    if (iss.actualReturnDate) {
      const d = new Date(iss.actualReturnDate);
      if (!isNaN(d.getTime())) {
        const mLabel = monthNames[d.getMonth()];
        if (monthCounts[mLabel]) {
          monthCounts[mLabel].returned += iss.returnedQuantity;
        }
      }
    }
  });

  const monthlyTrends = Object.keys(monthCounts).map((period) => ({
    period,
    issued: monthCounts[period].issued,
    returned: monthCounts[period].returned,
  }));

  const totalTrendsIssued = monthlyTrends.reduce((a, b) => a + b.issued, 0);
  const totalTrendsReturned = monthlyTrends.reduce((a, b) => a + b.returned, 0);
  const maxTrend = Math.max(...monthlyTrends.map((d) => Math.max(d.issued, d.returned)), 4);

  // 2. Real Condition breakdown (no fake add-ons!)
  let excellentCount = 0;
  let goodCount = 0;
  let damagedCount = 0;
  let missingCount = 0;

  for (const iss of issues) {
    if (Array.isArray(iss.returns)) {
      for (const ret of iss.returns) {
        if (ret.condition === 'Excellent') excellentCount += ret.returnedQuantity;
        else if (ret.condition === 'Good') goodCount += ret.returnedQuantity;
        else if (ret.condition === 'Damaged') damagedCount += ret.returnedQuantity;
        else if (ret.condition === 'Missing') missingCount += ret.returnedQuantity;
      }
    }
  }

  const totalAuditUnits = excellentCount + goodCount + damagedCount + missingCount;
  const condData = [
    { label: 'Excellent', count: excellentCount, color: 'bg-emerald-500', barColor: 'bg-emerald-500' },
    { label: 'Good (Minor wear)', count: goodCount, color: 'bg-blue-500', barColor: 'bg-blue-500' },
    { label: 'Damaged (Repairs)', count: damagedCount, color: 'bg-amber-500', barColor: 'bg-amber-500' },
    { label: 'Missing Hardware', count: missingCount, color: 'bg-rose-500', barColor: 'bg-rose-500' },
  ];

  // 3. Real Overdue vs On-Time breakdown
  const today = new Date().toISOString().split('T')[0];
  const overdueIssues = issues.filter((i) => i.outstandingQuantity > 0 && i.expectedReturnDate < today);
  const onTimeIssues = issues.filter((i) => i.status === 'Returned' || (i.outstandingQuantity > 0 && i.expectedReturnDate >= today));

  const totalIssuesCount = issues.length;
  const complianceRate = totalIssuesCount > 0 ? Math.round((onTimeIssues.length / totalIssuesCount) * 100) : 100;
  const overdueRate = totalIssuesCount > 0 ? Math.round((overdueIssues.length / totalIssuesCount) * 100) : 0;

  // 4. Most Frequently Issued items
  const resourceIssueCounts: Record<string, { name: string; category: string; count: number }> = {};
  for (const iss of issues) {
    if (!resourceIssueCounts[iss.resourceName]) {
      resourceIssueCounts[iss.resourceName] = {
        name: iss.resourceName,
        category: iss.category,
        count: 0,
      };
    }
    resourceIssueCounts[iss.resourceName].count += iss.issuedQuantity;
  }

  const topIssued = Object.values(resourceIssueCounts)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const maxTopCount = Math.max(...topIssued.map((t) => t.count), 4);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Chart 1: Issue vs Return Velocity */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm">Issue & Return Velocity Trends</h3>
              <p className="text-xs text-slate-500 mt-0.5">Physical checkouts versus returned inventory over time</p>
            </div>
            <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold">
              <button
                type="button"
                onClick={() => setTimeframe('monthly')}
                className={`px-3 py-1 rounded-lg transition ${
                  timeframe === 'monthly' ? 'bg-white shadow-2xs text-blue-600 font-bold' : 'text-slate-600'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setTimeframe('weekly')}
                className={`px-3 py-1 rounded-lg transition ${
                  timeframe === 'weekly' ? 'bg-white shadow-2xs text-blue-600 font-bold' : 'text-slate-600'
                }`}
              >
                Weekly
              </button>
            </div>
          </div>

          <div className="flex items-center gap-6 mb-4 text-xs font-medium">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-sm bg-blue-600" />
              <span className="text-slate-600">Dispatched ({totalTrendsIssued})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
              <span className="text-slate-600">Returned & Audited ({totalTrendsReturned})</span>
            </div>
          </div>

          {/* Bar Chart Columns or Empty State */}
          {totalTrendsIssued === 0 && totalTrendsReturned === 0 ? (
            <div className="h-44 border border-slate-200/80 rounded-2xl flex flex-col items-center justify-center p-6 text-center bg-slate-50/50 my-2">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-2 shadow-inner border border-blue-100/60 font-black">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <p className="text-xs font-black text-slate-800">No Checkouts Dispatched Yet</p>
              <p className="text-[11px] text-slate-400 mt-1 max-w-xs leading-relaxed">
                When equipment is issued to students at the checkout desk, loan and return velocities will graph here.
              </p>
            </div>
          ) : (
            <div className="h-44 flex items-end justify-between gap-4 pt-6 border-b border-slate-100">
              {monthlyTrends.map((d) => {
                const issuedHeight = Math.round((d.issued / maxTrend) * 100);
                const returnedHeight = Math.round((d.returned / maxTrend) * 100);

                return (
                  <div key={d.period} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                    <div className="w-full flex items-end justify-center gap-1.5 h-full">
                      {/* Issued Bar */}
                      <div className="relative w-1/2 flex items-end justify-center">
                        <div
                          style={{ height: `${Math.max(issuedHeight, 4)}%` }}
                          className={`w-full rounded-t-md transition-all relative ${
                            d.issued > 0 ? 'bg-blue-600 hover:bg-blue-700' : 'bg-slate-100'
                          }`}
                        >
                          {d.issued > 0 && (
                            <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] py-0.5 px-1.5 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap z-10 font-bold">
                              {d.issued} iss
                            </div>
                          )}
                        </div>
                      </div>
                      {/* Returned Bar */}
                      <div className="relative w-1/2 flex items-end justify-center">
                        <div
                          style={{ height: `${Math.max(returnedHeight, 4)}%` }}
                          className={`w-full rounded-t-md transition-all relative ${
                            d.returned > 0 ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-slate-100'
                          }`}
                        >
                          {d.returned > 0 && (
                            <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] py-0.5 px-1.5 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap z-10 font-bold">
                              {d.returned} ret
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-slate-500 mt-2">{d.period}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <p className="text-[11px] text-slate-400 mt-4 text-center">
          Physical hardware checkouts versus verified check-ins for this institution.
        </p>
      </div>

      {/* Chart 2: Return Condition Inspection Breakdown */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm">Return Condition Distribution</h3>
              <p className="text-xs text-slate-500 mt-0.5">Physical hardware health audited at check-in desk</p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-xl">
              {totalAuditUnits} Units Audited
            </span>
          </div>

          {totalAuditUnits === 0 ? (
            <div className="h-44 border border-slate-200/80 rounded-2xl flex flex-col items-center justify-center p-6 text-center bg-slate-50/50 my-2">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-2 shadow-inner border border-indigo-100/60 font-black">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </div>
              <p className="text-xs font-black text-slate-800">No Hardware Returns Audited</p>
              <p className="text-[11px] text-slate-400 mt-1 max-w-xs leading-relaxed">
                When equipment returns are checked in, inspection conditions (Excellent, Good, Damaged, Missing) will appear here.
              </p>
            </div>
          ) : (
            <>
              {/* Segmented Stack Bar */}
              <div className="h-3.5 w-full bg-slate-100 rounded-full overflow-hidden flex my-4">
                {condData.map((c) => {
                  const pct = Math.round((c.count / totalAuditUnits) * 100);
                  if (c.count === 0) return null;
                  return (
                    <div
                      key={c.label}
                      style={{ width: `${pct}%` }}
                      className={`${c.barColor} transition-all`}
                      title={`${c.label}: ${c.count} units (${pct}%)`}
                    />
                  );
                })}
              </div>

              <div className="space-y-3 mt-4">
                {condData.map((c) => {
                  const pct = totalAuditUnits > 0 ? Math.round((c.count / totalAuditUnits) * 100) : 0;
                  return (
                    <div key={c.label} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5">
                        <span className={`h-2.5 w-2.5 rounded-full ${c.color}`} />
                        <span className="font-medium text-slate-700">{c.label}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-slate-900">{c.count} units</span>
                        <span className="text-slate-400 font-mono w-10 text-right">{pct}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        <div className="mt-4 p-3 bg-amber-50/70 border border-amber-200/80 rounded-xl text-[11px] text-amber-900 flex items-center justify-between">
          <span>Damaged & missing units are strictly quarantined and deducted from usable inventory.</span>
        </div>
      </div>

      {/* Chart 3: Overdue vs On-Time Health */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm">Circulation Compliance & Overdue Status</h3>
              <p className="text-xs text-slate-500 mt-0.5">Ratio of timely returns versus delayed check-ins</p>
            </div>
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                complianceRate >= 90
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              {complianceRate}% Compliant
            </span>
          </div>

          <div className="space-y-4 my-2">
            <div>
              <div className="flex justify-between text-xs mb-1.5 font-medium">
                <span className="text-slate-700">Returned On-Time or Currently Within Due Window</span>
                <span className="font-mono font-bold text-emerald-600">
                  {onTimeIssues.length} Loans ({complianceRate}%)
                </span>
              </div>
              <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${complianceRate}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5 font-medium">
                <span className="text-slate-700">Past Expected Deadline (Overdue Stage)</span>
                <span className="font-mono font-bold text-rose-600">
                  {overdueIssues.length} Loans ({overdueRate}%)
                </span>
              </div>
              <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-rose-500 rounded-full" style={{ width: `${overdueRate}%` }} />
              </div>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-slate-400 mt-4">
          Automated loan notifications highlight overdue students on the circulation audit desk.
        </p>
      </div>

      {/* Chart 4: Most Frequently Issued Resources */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm">Most Frequently Issued Equipment</h3>
              <p className="text-xs text-slate-500 mt-0.5">Hardware assets with highest cumulative turnover</p>
            </div>
          </div>

          {topIssued.length === 0 ? (
            <div className="h-44 border border-slate-200/80 rounded-2xl flex flex-col items-center justify-center p-6 text-center bg-slate-50/50 my-2">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-2 shadow-inner border border-amber-100/60 font-black">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="20" x2="18" y2="10" />
                  <line x1="12" y1="20" x2="12" y2="4" />
                  <line x1="6" y1="20" x2="6" y2="14" />
                </svg>
              </div>
              <p className="text-xs font-black text-slate-800">No Equipment Issued Yet</p>
              <p className="text-[11px] text-slate-400 mt-1 max-w-xs leading-relaxed">
                As lab equipment and cameras are checked out to students, top demand items will rank here.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {topIssued.map((item, idx) => {
                const pct = Math.round((item.count / maxTopCount) * 100);
                return (
                  <div key={item.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-4 text-center font-bold text-slate-400 shrink-0">#{idx + 1}</span>
                        <span className="font-bold text-slate-800 truncate">{item.name}</span>
                        <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md font-medium shrink-0">
                          {item.category}
                        </span>
                      </div>
                      <span className="font-mono font-bold text-blue-600 shrink-0">{item.count} units</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${Math.max(pct, 4)}%` }}
                        className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end pt-3 border-t border-slate-100 mt-4">
          <span className="text-xs font-semibold text-slate-500">
            Real-time turnover velocity for your campus inventory
          </span>
        </div>
      </div>
    </div>
  );
}

import { Crown, Calendar, BarChart3 } from 'lucide-react';

export default function SubscriptionSettings() {
  return (
    <div className="flex flex-col gap-4">
      {/* ── Future Update Banner ─────────────────────────────────────────── */}
      <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-[18px] px-4 py-3.5">
        <span className="text-amber-500 mt-0.5 text-lg leading-none">🚧</span>
        <div>
          <p className="text-amber-700 font-bold text-[0.875rem]">Backend Not Yet Implemented</p>
          <p className="text-amber-600 text-[0.8125rem] font-medium mt-0.5 leading-relaxed">
            Subscription and billing management are planned for a future release. Information shown is for preview only.
          </p>
        </div>
      </div>

      {/* Section Header */}
      <div className="flex items-center gap-2 mb-2">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2e5bf0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" />
        </svg>
        <h2 className="app-section-title">Subscription & Plans</h2>
      </div>

      <div className="bg-white rounded-[20px] shadow-sm overflow-hidden">
        {/* Premium Plan Banner */}
        <div className="bg-[#2e5bf0] px-5 py-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Crown size={18} className="text-yellow-300" />
                <p className="text-white font-bold text-[1.125rem]">Premium Plan</p>
              </div>
              <p className="text-blue-200 text-[0.8125rem] font-medium">Active Subscription</p>
            </div>
            <div className="text-right">
              <p className="text-white font-bold text-[1.5rem] leading-none">$19.99</p>
              <p className="text-blue-200 text-[0.75rem] font-medium mt-0.5">/month</p>
            </div>
          </div>
          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-white/20">
            <div className="flex items-center gap-1.5 text-blue-100 text-[0.8125rem] font-medium">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
              Unlimited devices
            </div>
            <div className="flex items-center gap-1.5 text-blue-100 text-[0.8125rem] font-medium">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" /><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
              </svg>
              30-day storage
            </div>
          </div>
        </div>

        {/* Next Renewal */}
        <div className="flex items-center gap-4 px-5 py-4 border-b border-gray-100">
          <div className="app-icon-bubble bg-blue-100 text-blue-500 shrink-0">
            <Calendar size={20} className="text-blue-500" />
          </div>
          <div className="flex-1">
            <p className="text-gray-900 font-semibold text-[0.9375rem]">Next Renewal</p>
            <p className="text-gray-400 text-[0.8125rem] font-medium mt-0.5">January 15, 2026</p>
          </div>
        </div>

        {/* Compare Plans */}
        <div className="flex items-center gap-4 px-5 py-4">
          <div className="app-icon-bubble bg-purple-100 text-purple-500 shrink-0">
            <BarChart3 size={20} className="text-purple-500" />
          </div>
          <div className="flex-1">
            <p className="text-gray-900 font-semibold text-[0.9375rem]">Compare Plans</p>
            <p className="text-gray-400 text-[0.8125rem] font-medium mt-0.5">View all available plans</p>
          </div>
          <svg className="text-gray-300" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </div>
      </div>
    </div>
  );
}

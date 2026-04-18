import { useState, useEffect } from 'react';
import { Mail, X, Plus, Loader2, AlertCircle } from 'lucide-react';
import { userApi } from '../../api/user.api';

export default function SecondaryEmails() {
  const [emails,      setEmails]      = useState<string[]>([]);
  const [newEmail,    setNewEmail]    = useState('');
  const [loading,     setLoading]     = useState(true);
  const [adding,      setAdding]      = useState(false);
  const [removing,    setRemoving]    = useState<string | null>(null);
  const [addError,    setAddError]    = useState<string | null>(null);
  const [loadError,   setLoadError]   = useState<string | null>(null);

  /* ── Load on mount ────────────────────────────────────────────────────── */
  useEffect(() => {
    (async () => {
      try {
        const list = await userApi.getSecondaryEmails();
        setEmails(list);
      } catch (e: any) {
        setLoadError(e.message ?? 'Failed to load emails');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  /* ── Add email ────────────────────────────────────────────────────────── */
  const handleAdd = async () => {
    const email = newEmail.trim().toLowerCase();
    if (!email) return;
    setAddError(null);
    setAdding(true);
    try {
      const updated = await userApi.addSecondaryEmail(email);
      setEmails(updated);
      setNewEmail('');
    } catch (e: any) {
      // 409 "Email already added" → inline error under input
      setAddError(e.message ?? 'Failed to add email');
    } finally {
      setAdding(false);
    }
  };

  /* ── Remove email ─────────────────────────────────────────────────────── */
  const handleRemove = async (email: string) => {
    setRemoving(email);
    try {
      const updated = await userApi.removeSecondaryEmail(email);
      setEmails(updated);
    } catch (e: any) {
      // Not fatal — just log
      console.warn('[SecondaryEmails] Remove failed:', e.message);
    } finally {
      setRemoving(null);
    }
  };

  /* ── Render ───────────────────────────────────────────────────────────── */
  return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-bottom-2 duration-300 gap-6">

      {/* ── Add Email Card ── */}
      <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
        <h2 className="app-section-title mb-6">Add Secondary Email</h2>

        <div className="space-y-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-500 ml-1">Email Address</label>
            <div className="flex gap-2">
              <input
                id="secondary-email-input"
                type="email"
                placeholder="example@email.com"
                value={newEmail}
                onChange={e => { setNewEmail(e.target.value); setAddError(null); }}
                onKeyDown={e => e.key === 'Enter' && handleAdd()}
                className={`flex-1 bg-white border rounded-[14px] px-4 py-3.5 text-gray-900 text-[0.9375rem] focus:outline-none focus:ring-1 transition-all font-medium placeholder-gray-400 ${
                  addError
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-300'
                    : 'border-gray-200 focus:border-blue-500 focus:ring-blue-500'
                }`}
              />
              <button
                id="add-secondary-email-btn"
                onClick={handleAdd}
                disabled={adding || !newEmail.includes('@')}
                className="px-4 py-3.5 bg-[#2e5bf0] hover:bg-blue-700 disabled:opacity-50 text-white rounded-[14px] font-semibold transition-all flex items-center gap-1.5 shrink-0"
              >
                {adding
                  ? <Loader2 size={16} className="animate-spin" />
                  : <Plus size={16} />
                }
                Add
              </button>
            </div>
            {addError && (
              <div className="flex items-center gap-1.5 mt-0.5 ml-1">
                <AlertCircle size={13} className="text-red-500 shrink-0" />
                <p className="text-red-500 text-xs font-medium">{addError}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Current Emails ── */}
      <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
        <h2 className="app-section-title mb-6">Current Secondary Emails</h2>

        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 size={22} className="animate-spin text-[#2e5bf0]" />
          </div>
        ) : loadError ? (
          <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-500 text-sm font-medium text-center">
            {loadError}
          </div>
        ) : emails.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-4">No secondary emails added yet.</p>
        ) : (
          <div className="space-y-3">
            {emails.map((email) => (
              <div
                key={email}
                className="flex items-center justify-between bg-gray-50/80 border border-gray-100 rounded-[16px] px-4 py-4 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0 text-[#2e5bf0]">
                    <Mail size={16} strokeWidth={2.5} />
                  </div>
                  <span className="text-gray-900 font-medium text-[0.9375rem]">{email}</span>
                </div>

                <button
                  onClick={() => handleRemove(email)}
                  disabled={removing === email}
                  className="p-1.5 rounded-full text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
                  title={`Remove ${email}`}
                >
                  {removing === email
                    ? <Loader2 size={15} className="animate-spin" />
                    : <X size={15} strokeWidth={2.5} />
                  }
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}

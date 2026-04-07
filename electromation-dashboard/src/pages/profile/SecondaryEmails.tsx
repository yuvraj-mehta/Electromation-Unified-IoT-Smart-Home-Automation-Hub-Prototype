import { useState, useEffect } from 'react';
import { Mail, Loader2 } from 'lucide-react';
import { userApi } from '../../api/user.api';

export default function SecondaryEmails() {
  const [emails,   setEmails]   = useState<string[]>([]);
  const [input,    setInput]    = useState('');
  const [loading,  setLoading]  = useState(true);
  const [adding,   setAdding]   = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [error,    setError]    = useState('');

  // Fetch from server on mount
  useEffect(() => {
    userApi.getSecondaryEmails()
      .then(setEmails)
      .catch(() => setError('Failed to load secondary emails.'))
      .finally(() => setLoading(false));
  }, []);

  const addEmail = async () => {
    const trimmed = input.trim();
    if (!trimmed) { setError('Please enter an email address.'); return; }
    if (!/\S+@\S+\.\S+/.test(trimmed)) { setError('Please enter a valid email.'); return; }
    if (emails.includes(trimmed)) { setError('Email already added.'); return; }

    setAdding(true);
    setError('');
    try {
      const updated = await userApi.addSecondaryEmail(trimmed);
      setEmails(updated);
      setInput('');
    } catch (e: any) {
      setError(e.message ?? 'Failed to add email.');
    } finally {
      setAdding(false);
    }
  };

  const remove = async (email: string) => {
    setRemoving(email);
    try {
      const updated = await userApi.removeSecondaryEmail(email);
      setEmails(updated);
    } catch (e: any) {
      setError(e.message ?? 'Failed to remove email.');
    } finally {
      setRemoving(null);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Add Email Card */}
      <div className="bg-white rounded-[20px] shadow-sm px-6 py-6 flex flex-col gap-4">
        <h2 className="app-section-title">Add Secondary Email</h2>

        <div className="flex flex-col gap-1.5">
          <label className="text-gray-500 text-sm font-medium">Email Address</label>
          <input
            id="secondary-email-input"
            type="email"
            value={input}
            onChange={e => { setInput(e.target.value); setError(''); }}
            onKeyDown={e => e.key === 'Enter' && addEmail()}
            placeholder="example@email.com"
            className="w-full bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-900 text-[0.9375rem] font-medium outline-none focus:border-[#2e5bf0] focus:bg-white transition-colors placeholder:text-gray-300"
          />
          {error && <p className="text-red-500 text-[0.8125rem] font-medium">{error}</p>}
        </div>

        <button
          id="add-email-btn"
          onClick={addEmail}
          disabled={adding}
          className="w-full py-4 bg-[#2e5bf0] disabled:opacity-70 rounded-[16px] text-white text-[0.9375rem] font-bold hover:bg-[#2348d8] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
        >
          {adding && <Loader2 size={16} className="animate-spin" />}
          {adding ? 'Adding...' : 'Add Email'}
        </button>
      </div>

      {/* Current Secondary Emails Card */}
      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 size={24} className="animate-spin text-[#2e5bf0]" />
        </div>
      ) : emails.length > 0 && (
        <div className="bg-white rounded-[20px] shadow-sm px-6 py-6 flex flex-col gap-4">
          <h2 className="app-section-title">Current Secondary Emails</h2>

          <div className="flex flex-col gap-3">
            {emails.map(email => (
              <div key={email} className="flex items-center gap-3">
                <Mail size={18} className="text-[#2e5bf0] shrink-0" />
                <span className="text-gray-700 text-sm font-medium flex-1 truncate">{email}</span>
                <button
                  onClick={() => remove(email)}
                  disabled={removing === email}
                  className="text-red-500 text-[0.8125rem] font-semibold hover:text-red-600 transition-colors disabled:opacity-50 shrink-0"
                >
                  {removing === email ? 'Removing...' : 'Remove'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

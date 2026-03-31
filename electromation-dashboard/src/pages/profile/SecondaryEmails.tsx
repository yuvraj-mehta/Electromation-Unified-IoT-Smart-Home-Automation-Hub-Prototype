import { useState } from 'react';
import { Mail } from 'lucide-react';

export default function SecondaryEmails() {
  const [input, setInput] = useState('');
  const [emails, setEmails] = useState<string[]>(['hello@gmail.com']);
  const [error, setError] = useState('');

  const addEmail = () => {
    const trimmed = input.trim();
    if (!trimmed) { setError('Please enter an email address'); return; }
    if (!/\S+@\S+\.\S+/.test(trimmed)) { setError('Please enter a valid email'); return; }
    if (emails.includes(trimmed)) { setError('Email already added'); return; }
    setEmails([...emails, trimmed]);
    setInput('');
    setError('');
  };

  const remove = (email: string) => {
    setEmails(emails.filter((e) => e !== email));
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Add Email Card */}
      <div className="bg-white rounded-[20px] shadow-sm px-6 py-6 flex flex-col gap-4">
        <h2 className="text-gray-900 font-bold text-[20px]">Add Secondary Email</h2>

        <div className="flex flex-col gap-1.5">
          <label className="text-gray-500 text-[14px] font-medium">Email Address</label>
          <input
            id="secondary-email-input"
            type="email"
            value={input}
            onChange={(e) => { setInput(e.target.value); setError(''); }}
            onKeyDown={(e) => e.key === 'Enter' && addEmail()}
            placeholder="example@email.com"
            className="w-full bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-900 text-[15px] font-medium outline-none focus:border-[#2e5bf0] focus:bg-white transition-colors placeholder:text-gray-300"
          />
          {error && <p className="text-red-500 text-[13px] font-medium">{error}</p>}
        </div>

        <button
          id="add-email-btn"
          onClick={addEmail}
          className="w-full py-4 bg-[#2e5bf0] rounded-[16px] text-white text-[15px] font-bold hover:bg-[#2348d8] active:scale-[0.98] transition-all"
        >
          Add Email
        </button>
      </div>

      {/* Current Secondary Emails Card */}
      {emails.length > 0 && (
        <div className="bg-white rounded-[20px] shadow-sm px-6 py-6 flex flex-col gap-4">
          <h2 className="text-gray-900 font-bold text-[18px]">Current Secondary Emails</h2>

          <div className="flex flex-col gap-3">
            {emails.map((email) => (
              <div key={email} className="flex items-center gap-3">
                <Mail size={18} className="text-[#2e5bf0] shrink-0" />
                <span className="text-gray-700 text-[14px] font-medium flex-1">{email}</span>
                <button
                  onClick={() => remove(email)}
                  className="text-red-500 text-[13px] font-semibold hover:text-red-600 transition-colors"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

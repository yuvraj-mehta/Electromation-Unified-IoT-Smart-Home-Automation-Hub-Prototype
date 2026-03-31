import { useState } from 'react';
import { Mail } from 'lucide-react';

export default function SecondaryEmails() {
  const [emails, setEmails] = useState(['hello@gmail.com']);
  const [newEmail, setNewEmail] = useState('');

  const handleAdd = () => {
    if (newEmail.includes('@') && !emails.includes(newEmail)) {
      setEmails([...emails, newEmail]);
      setNewEmail('');
    }
  };

  const handleRemove = (emailToRemove: string) => {
    setEmails(emails.filter(e => e !== emailToRemove));
  };

  return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-bottom-2 duration-300 gap-6">
      
      {/* Add Email Card */}
      <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
        <h2 className="text-[18px] font-semibold text-gray-900 mb-6">Add Secondary Email</h2>
        
        <div className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[14px] font-medium text-gray-500 ml-1">Email Address</label>
            <input 
              type="email"
              placeholder="example@email.com"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-[14px] px-4 py-3.5 text-gray-900 text-[15px] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium placeholder-gray-400"
            />
          </div>

          <button 
            onClick={handleAdd}
            className="w-full bg-[#2e5bf0] hover:bg-blue-700 text-white font-semibold py-3.5 rounded-[14px] shadow-sm transition-all"
          >
            Add Email
          </button>
        </div>
      </div>

      {/* Current Emails Map */}
      <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
        <h2 className="text-[18px] font-semibold text-gray-900 mb-6">Current Secondary Emails</h2>
        
        <div className="space-y-3">
          {emails.length === 0 ? (
            <div className="text-gray-400 text-sm text-center py-4">No secondary emails added.</div>
          ) : (
            emails.map((email, i) => (
              <div key={i} className="flex items-center justify-between bg-gray-50/80 border border-gray-100 rounded-[16px] px-4 py-4 group">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0 text-[#2e5bf0]">
                    <Mail size={16} strokeWidth={2.5} />
                  </div>
                  <span className="text-gray-900 font-medium text-[15px]">{email}</span>
                </div>
                
                <button 
                  onClick={() => handleRemove(email)}
                  className="font-semibold text-red-500 text-[14px] hover:text-red-600 transition-colors pr-1"
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
      </div>
      
    </div>
  );
}

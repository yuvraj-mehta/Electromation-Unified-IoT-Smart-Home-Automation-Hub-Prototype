import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  title?: string;
  backTo?: string;
}

export default function Header({ title = 'Device', backTo }: HeaderProps) {
  const navigate = useNavigate();
  const handleBack = () => { if (backTo) navigate(backTo); else navigate(-1); };

  return (
    <div className="bg-[#2e5bf0] pt-12 md:pt-6 rounded-b-[32px] px-6 md:px-10 pb-6 text-white relative shadow-md z-10">
      <div className="flex items-center justify-between max-w-4xl md:mx-auto">
        <button
          onClick={handleBack}
          className="p-2 -ml-2 rounded-full bg-white/20 hover:bg-white/30 transition tap-highlight-transparent"
        >
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-xl md:text-2xl font-semibold tracking-tight">{title}</h1>
        <div className="w-10" />
      </div>
    </div>
  );
}

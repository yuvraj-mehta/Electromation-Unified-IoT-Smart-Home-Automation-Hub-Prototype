/**
 * PageHeader — the ONE shared blue header used by every page that has
 * a back button + centred title.  Use this component everywhere so that
 * all pages look identical at any screen size.
 *
 * Props:
 *   title    – page title text
 *   onBack   – optional callback; defaults to navigate(-1)
 *   right    – optional JSX element placed on the right (e.g. avatar, action btn)
 *   children – optional content rendered inside the blue strip, below the title row
 */
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  onBack?: () => void;
  right?: ReactNode;
  children?: ReactNode;
}

export default function PageHeader({ title, onBack, right, children }: PageHeaderProps) {
  const navigate = useNavigate();
  const handleBack = () => (onBack ? onBack() : navigate(-1));

  return (
    <div className="bg-[#2e5bf0] pt-14 md:pt-8 rounded-b-[32px] px-6 md:px-10 pb-6 text-white shadow-md z-10">
      <div className="max-w-3xl md:mx-auto">
        {/* Title row */}
        <div className="flex items-center justify-between">
          <button onClick={handleBack} className="app-header-icon-btn">
            <ChevronLeft size={22} />
          </button>
          <h1 className="app-page-title">{title}</h1>
          {/* Right slot — always reserve space so title stays centred */}
          <div className="flex-shrink-0">
            {right ?? <div className="w-10" />}
          </div>
        </div>
        {/* Optional extra content inside the blue strip */}
        {children && <div className="mt-5">{children}</div>}
      </div>
    </div>
  );
}

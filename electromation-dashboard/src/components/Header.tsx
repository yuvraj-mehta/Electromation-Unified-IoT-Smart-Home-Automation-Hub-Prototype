import PageHeader from './PageHeader';

interface HeaderProps {
  title?: string;
}

/**
 * Thin wrapper kept for backward compatibility with device pages.
 * Renders the shared PageHeader directly — no extra wrapper div
 * so the blue strip always spans full-width.
 */
export default function Header({ title = 'Device' }: HeaderProps) {
  return <PageHeader title={title} />;
}

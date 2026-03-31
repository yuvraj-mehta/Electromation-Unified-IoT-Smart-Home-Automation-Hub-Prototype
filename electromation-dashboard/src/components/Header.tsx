import PageHeader from './PageHeader';

interface HeaderProps {
  title?: string;
  backTo?: string;
}

/**
 * Legacy Header wrapper — now delegates to the shared PageHeader so that
 * ALL device sub-pages automatically get the unified header design.
 */
export default function Header({ title = 'Device' }: HeaderProps) {
  return (
    <div className="max-w-4xl md:mx-auto">
      <PageHeader title={title} />
    </div>
  );
}

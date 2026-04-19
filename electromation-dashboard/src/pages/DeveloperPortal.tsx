import { useState, useEffect } from "react";
import {
  Book,
  Search,
  FileText,
  Shield,
  Cpu,
  Zap,
  Layout,
  Award,
  ArrowLeft,
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import docsManifest from "../data/docsMap.json";

type DocLoader = () => Promise<{ default: string }>;

const DOC_LOADERS: Record<string, DocLoader> = {
  "sys-design": () =>
    import("../../../developer-docs/system-architecture/system-design.md?raw"),
  "matter-discovery": () =>
    import("../../../developer-docs/system-architecture/matter-discovery.md?raw"),
  "ui-performance": () =>
    import("../../../developer-docs/system-architecture/ui-performance.md?raw"),
  "backend-internals": () =>
    import("../../../developer-docs/backend/server-internals.md?raw"),
  "api-reference": () =>
    import("../../../developer-docs/api/api-reference.md?raw"),
  "team-api-reference": () =>
    import("../../../docs/team-docs/shared/api-reference.md?raw"),
  "db-schema": () =>
    import("../../../developer-docs/database/schema-reference.md?raw"),
  "db-flow": () => import("../../../developer-docs/database/data-flow.md?raw"),
  automations: () => import("../../../developer-docs/features/automations.md?raw"),
  notifications: () =>
    import("../../../developer-docs/features/notifications.md?raw"),
  "local-setup": () =>
    import("../../../developer-docs/setup/local-development.md?raw"),
  firmware: () =>
    import("../../../developer-docs/operations/firmware-guide.md?raw"),
  "matter-onboarding": () =>
    import("../../../developer-docs/operations/matter-onboarding.md?raw"),
  "firmware-dimmable": () =>
    import("../../../developer-docs/esp-firmware/dimmable-light.md?raw"),
  "firmware-fan": () => import("../../../developer-docs/esp-firmware/fan.md?raw"),
  "firmware-motion": () =>
    import("../../../developer-docs/esp-firmware/motion-sensor.md?raw"),
  "dev-docs-home": () => import("../../../developer-docs/README.md?raw"),
  "project-status": () => import("../../../developer-docs/project-status.md?raw"),
  roadmap: () => import("../../../developer-docs/roadmap/detailed-roadmap.md?raw"),
  startup: () =>
    import("../../../developer-docs/industrial/startup-handover.md?raw"),
  "team-onboarding": () => import("../../../docs/team-docs/onboarding.md?raw"),
  "nitp-report": () =>
    import("../../../docs/academic/minor-project-report.md?raw"),
  "data-theory": () => import("../../../docs/academic/data-theory.md?raw"),
};

export default function DeveloperPortal() {
  const [activeDocId, setActiveDocId] = useState("sys-design");
  const [searchQuery, setSearchQuery] = useState("");
  const [content, setContent] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const getIcon = (id: string, size = 18) => {
    switch (id) {
      case "sys-design":
        return <Layout size={size} />;
      case "api-reference":
      case "team-api-reference":
        return <Zap size={size} />;
      case "nitp-report":
        return <Award size={size} />;
      case "startup":
        return <Shield size={size} />;
      case "firmware":
      case "firmware-dimmable":
      case "firmware-fan":
      case "firmware-motion":
        return <Cpu size={size} />;
      default:
        return <FileText size={size} />;
    }
  };

  const activeDoc = docsManifest.sections
    .flatMap((s) => s.items)
    .find((i) => i.id === activeDocId);

  const filteredSections = docsManifest.sections
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) =>
          item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          section.title.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    }))
    .filter((section) => section.items.length > 0);

  useEffect(() => {
    let cancelled = false;

    async function loadDocument() {
      if (!activeDoc) {
        setContent("Document metadata is missing for the current selection.");
        return;
      }

      const loader = DOC_LOADERS[activeDoc.id];

      setLoading(true);
      try {
        if (!loader) {
          setContent(
            `No markdown loader is configured for ${activeDoc.title}.\n\nExpected source: ${activeDoc.path}`,
          );
          return;
        }

        const mod = await loader();
        if (!cancelled) {
          setContent(mod.default);
        }
      } catch (error) {
        if (!cancelled) {
          setContent(
            `Failed to load ${activeDoc.title}.\n\nSource path: ${activeDoc.path}\nError: ${String(error)}`,
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDocument();

    return () => {
      cancelled = true;
    };
  }, [activeDocId]);

  return (
    <div className="flex h-screen bg-[#EEF0F8]">
      {/* Integrated Section Nav */}
      <aside className="w-72 flex flex-col border-r border-gray-200">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200/50">
              <Book size={20} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-none">
                Dev Docs
              </h1>
              <p className="text-[0.625rem] text-gray-400 font-bold uppercase tracking-wider mt-1">
                Integrated Portal
              </p>
            </div>
          </div>

          <div className="relative mb-4">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={14}
            />
            <input
              type="text"
              placeholder="Search docs..."
              className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2e5bf0]/10 focus:border-[#2e5bf0] transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 pb-8 space-y-6">
          {filteredSections.map((section) => (
            <div key={section.title}>
              <h3 className="px-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                {section.title}
              </h3>
              <div className="space-y-0.5">
                {section.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveDocId(item.id)}
                    className={`doc-sidebar-link ${activeDocId === item.id ? "active" : ""} w-full`}
                  >
                    <span
                      className={`${activeDocId === item.id ? "text-[#2e5bf0]" : "text-gray-400 transition-colors"}`}
                    >
                      {getIcon(item.id, 16)}
                    </span>
                    {item.title}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      {/* Content Area */}
      <main className="flex-1 overflow-y-auto bg-white relative">
        <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-100 px-10 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span>Core Hub</span>
            <span className="opacity-40">/</span>
            <span className="text-gray-900 font-semibold">
              {activeDoc?.title}
            </span>
          </div>
          <div className="flex items-center gap-3">
             <Link
              to="/"
              className="text-[10px] font-bold px-3 py-1.5 bg-[#2e5bf0] rounded-lg text-white hover:bg-[#1e4ad0] transition-colors flex items-center gap-1.5"
            >
              <ArrowLeft size={12} />
              Launch Hub
            </Link>
             <a
              href="https://github.com/yuvraj-mehta/electromation"
              target="_blank"
              rel="noreferrer"
              className="text-[10px] font-bold px-3 py-1.5 bg-gray-50 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
            >
              GitHub Source
            </a>
          </div>
        </header>

        <article className="max-w-4xl mx-auto px-10 py-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeDocId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
            >
              <div className="mb-3 inline-flex items-center px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-600 text-[9px] font-bold uppercase tracking-wider">
                {activeDocId.startsWith("nitp") || activeDocId === "data-theory"
                  ? "Academic Context"
                  : "Technical Spec"}
              </div>
              
              <div className="doc-content">
                {loading ? (
                  <div className="flex flex-col gap-5 pt-8">
                    <div className="h-10 w-2/3 bg-gray-50 rounded-lg animate-pulse" />
                    <div className="h-4 w-full bg-gray-50/50 rounded animate-pulse" />
                    <div className="h-4 w-5/6 bg-gray-50/50 rounded animate-pulse" />
                    <div className="h-4 w-4/6 bg-gray-50/50 rounded animate-pulse" />
                    <div className="mt-8 h-40 w-full bg-gray-50/30 rounded-2xl animate-pulse" />
                  </div>
                ) : (
                  <ReactMarkdown>{content}</ReactMarkdown>
                )}
              </div>

              {!loading && (
                <div className="mt-16 pt-8 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400 font-medium">
                  <p>Document: {activeDoc?.path}</p>
                  <p>© 2026 Electromation Hub Development</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </article>
      </main>
    </div>
  );
}

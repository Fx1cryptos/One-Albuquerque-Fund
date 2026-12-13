import { useEffect, useState } from 'react';
import { AlertTriangle, FileText, MessageSquarePlus, Search, Upload } from 'lucide-react';
import type {
  DocumentCorrection,
  KnowledgeDocument,
  UserRole,
} from '../shared-types/index';

interface KnowledgeCenterPanelProps {
  role: UserRole;
  onRefreshAudit?: () => void;
}

export function KnowledgeCenterPanel({ role, onRefreshAudit }: KnowledgeCenterPanelProps) {
  const [documents, setDocuments] = useState<KnowledgeDocument[]>([]);
  const [corrections, setCorrections] = useState<DocumentCorrection[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);

  // Upload form state
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadFilename, setUploadFilename] = useState('');
  const [uploadDepartment, setUploadDepartment] = useState('Programs & Grants');
  const [uploadSensitivity, setUploadSensitivity] = useState<'public' | 'internal' | 'restricted'>('internal');
  const [uploadContent, setUploadContent] = useState('');
  const [uploadFeedback, setUploadFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // Correction form state
  const [correctionNote, setCorrectionNote] = useState('');
  const [correctionFeedback, setCorrectionFeedback] = useState<string | null>(null);

  async function loadDocuments(q = '') {
    setLoading(true);
    try {
      const url = q
        ? `/api/knowledge/documents?q=${encodeURIComponent(q)}`
        : '/api/knowledge/documents';
      const res = await fetch(url, {
        headers: { 'x-hub-role': role },
      });
      const data = await res.json();
      setDocuments(data.documents || []);
      setCorrections(data.corrections || []);
      if (!selectedDocId && data.documents?.length) {
        setSelectedDocId(data.documents[0].id);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDocuments(searchQuery);
  }, [role]);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    await loadDocuments(searchQuery);
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    setUploadFeedback(null);
    const res = await fetch('/api/knowledge/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-hub-role': role,
      },
      body: JSON.stringify({
        title: uploadTitle,
        filename: uploadFilename,
        department: uploadDepartment,
        sensitivity: uploadSensitivity,
        sizeBytes: new Blob([uploadContent]).size || 1024,
        content: uploadContent,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setUploadFeedback({ ok: false, msg: data.error || 'Upload validation failed.' });
      return;
    }
    setUploadFeedback({
      ok: true,
      msg: data.duplicateOf
        ? `Indexed "${data.document.title}" and flagged duplicate checksum (${data.duplicateOf}).`
        : `Indexed "${data.document.title}" as pending review.`,
    });
    setUploadTitle('');
    setUploadFilename('');
    setUploadContent('');
    await loadDocuments(searchQuery);
    onRefreshAudit?.();
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadFilename(file.name);
    if (!uploadTitle) {
      setUploadTitle(file.name.replace(/\.[^.]+$/, ''));
    }
    if (file.type.startsWith('text/') || /\.(csv|md|txt)$/i.test(file.name)) {
      const text = await file.text();
      setUploadContent(text.slice(0, 12000));
    } else {
      setUploadContent(
        `[Extracted text preview for ${file.name} (${file.size} bytes)] — Attach parsed document summary or OCR output for indexing.`
      );
    }
  }

  async function handleSubmitCorrection(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedDocId || !correctionNote.trim()) return;
    setCorrectionFeedback(null);
    const res = await fetch('/api/knowledge/corrections', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-hub-role': role,
      },
      body: JSON.stringify({
        documentId: selectedDocId,
        note: correctionNote,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setCorrectionFeedback(data.error || 'Could not save feedback.');
      return;
    }
    setCorrectionNote('');
    setCorrectionFeedback('Feedback recorded for Knowledge Center review.');
    await loadDocuments(searchQuery);
    onRefreshAudit?.();
  }

  const selectedDoc = documents.find((d) => d.id === selectedDocId) ?? documents[0] ?? null;

  return (
    <div className="space-y-6">
      {/* Search & Filter Header */}
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-xs font-mono text-[#1D4ED8]">
              Module 02 · Organizational Knowledge Center
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-slate-900">
              Indexed documents, version provenance &amp; conflict detection
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Showing documents permitted for active role{' '}
              <span className="font-mono text-slate-900">{role}</span>. Test fixtures are clearly
              labeled.
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex items-center gap-2 w-full lg:w-96">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Semantic keyword search..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium bg-[#0B1D3A] text-white rounded-md hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              Search
            </button>
          </form>
        </div>

        {/* Document Index Table */}
        <div className="mt-6 overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-mono text-slate-500">
                <th className="py-2.5 px-4">Document</th>
                <th className="py-2.5 px-4">Department</th>
                <th className="py-2.5 px-4">Sensitivity</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-6 px-4 text-center text-slate-500">
                    Loading indexed knowledge records...
                  </td>
                </tr>
              ) : documents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 px-4 text-center text-slate-500">
                    No matching documents authorized for this role.
                  </td>
                </tr>
              ) : (
                documents.map((doc) => {
                  const isSelected = selectedDoc?.id === doc.id;
                  return (
                    <tr
                      key={doc.id}
                      onClick={() => setSelectedDocId(doc.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <p className="font-medium text-slate-900">{doc.title}</p>
                        <p className="text-xs font-mono text-slate-500">
                          {doc.id} · {doc.fileType} · {doc.version}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{doc.department}</td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-700">
                        {doc.sensitivity}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {doc.status === 'approved' && (
                          <span className="font-medium text-emerald-700">Approved</span>
                        )}
                        {doc.status === 'outdated' && (
                          <span className="font-medium text-amber-700">Outdated</span>
                        )}
                        {doc.status === 'conflict_flagged' && (
                          <span className="font-medium text-red-700">Conflict Flagged</span>
                        )}
                        {doc.status === 'pending_review' && (
                          <span className="font-medium text-blue-700">Pending Review</span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-500 tabular-nums">
                        {doc.updatedAt}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inspector + Upload Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#1D4ED8]" />
            <h3 className="text-base font-semibold text-slate-900">
              Document Provenance &amp; Staff Feedback
            </h3>
          </div>

          {selectedDoc ? (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-mono text-slate-500">
                  {selectedDoc.sourceRef} · SHA-256: {selectedDoc.checksumSha256.slice(0, 16)}…
                </p>
                <h4 className="mt-1 font-serif text-lg font-semibold text-slate-900">
                  {selectedDoc.title}
                </h4>
              </div>

              {selectedDoc.conflictNote && (
                <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-md flex items-start gap-2.5 text-xs text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>{selectedDoc.conflictNote}</span>
                </div>
              )}

              <p className="text-sm text-slate-700 leading-relaxed p-3.5 bg-slate-50 border border-slate-200 rounded-md">
                {selectedDoc.content}
              </p>

              <form onSubmit={handleSubmitCorrection} className="space-y-2.5 pt-2 border-t border-slate-200">
                <label
                  htmlFor="correction-note"
                  className="flex items-center gap-1.5 text-xs font-mono text-slate-600"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                  <span>Record Correction or Outdated Flag</span>
                </label>
                <div className="flex gap-2">
                  <input
                    id="correction-note"
                    type="text"
                    value={correctionNote}
                    onChange={(e) => setCorrectionNote(e.target.value)}
                    placeholder="Flag conflict, outdated date, or verification note..."
                    className="flex-1 px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                  <button
                    type="submit"
                    disabled={!correctionNote.trim()}
                    className="px-4 py-2 text-sm font-medium bg-[#0B1D3A] text-white rounded-md hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    Log Note
                  </button>
                </div>
                {correctionFeedback && (
                  <p className="text-xs text-emerald-700">{correctionFeedback}</p>
                )}
              </form>

              {corrections.length > 0 && (
                <div className="pt-2">
                  <p className="text-xs font-mono text-slate-500">Recent Staff Corrections</p>
                  <ul className="mt-2 space-y-2">
                    {corrections.slice(0, 3).map((corr) => (
                      <li
                        key={corr.id}
                        className="text-xs text-slate-600 p-2.5 bg-slate-50 border border-slate-200 rounded"
                      >
                        <span className="font-mono text-slate-800">{corr.documentId}</span> ·{' '}
                        {corr.note} ({corr.submittedBy})
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-slate-500">Select a document row to inspect provenance.</p>
          )}
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex items-center gap-2">
            <Upload className="w-4 h-4 text-[#1D4ED8]" />
            <h3 className="text-base font-semibold text-slate-900">
              Validated Document Ingestion
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Validates extension (PDF, DOCX, CSV, XLSX, TXT, MD), size cap (10 MB), path safety,
            and SHA-256 duplicate detection.
          </p>

          <form onSubmit={handleUpload} className="mt-4 space-y-3.5">
            <div>
              <label className="block text-xs font-mono text-slate-500 mb-1">
                Optional Local File Picker
              </label>
              <input
                type="file"
                accept=".pdf,.docx,.csv,.xlsx,.txt,.md"
                onChange={handleFileSelect}
                className="block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border file:border-slate-300 file:text-xs file:font-medium file:bg-slate-50 hover:file:bg-slate-100"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono text-slate-500 mb-1">
                  Document Title
                </label>
                <input
                  type="text"
                  required
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder="e.g., 2026 Youth Program Policy"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-500 mb-1">
                  Filename (with extension)
                </label>
                <input
                  type="text"
                  required
                  value={uploadFilename}
                  onChange={(e) => setUploadFilename(e.target.value)}
                  placeholder="e.g., youth-policy-2026.pdf"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono text-slate-500 mb-1">Department</label>
                <input
                  type="text"
                  value={uploadDepartment}
                  onChange={(e) => setUploadDepartment(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-500 mb-1">
                  Sensitivity Classification
                </label>
                <select
                  value={uploadSensitivity}
                  onChange={(e) =>
                    setUploadSensitivity(e.target.value as 'public' | 'internal' | 'restricted')
                  }
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md"
                >
                  <option value="public">Public</option>
                  <option value="internal">Internal Staff</option>
                  <option value="restricted">Restricted (Super Admin only)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-500 mb-1">
                Extracted Document Content
              </label>
              <textarea
                rows={4}
                required
                value={uploadContent}
                onChange={(e) => setUploadContent(e.target.value)}
                placeholder="Paste or load document text for semantic indexing..."
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md"
              />
            </div>

            {uploadFeedback && (
              <p
                className={`text-xs p-2.5 rounded border ${
                  uploadFeedback.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                {uploadFeedback.msg}
              </p>
            )}

            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium bg-[#1D4ED8] text-white rounded-md hover:bg-blue-800 transition-colors"
            >
              Validate &amp; Index Document
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

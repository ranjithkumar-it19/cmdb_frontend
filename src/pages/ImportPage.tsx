import { useState, useRef } from 'react';
import { importApi } from '../api/client';
import type { CsvPreview, CsvImportSummary } from '../types';
import {
  Upload, Download, FileSpreadsheet, CheckCircle2,
  AlertTriangle, Loader2, ArrowRight, RotateCcw
} from 'lucide-react';

export default function ImportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<CsvPreview | null>(null);
  const [summary, setSummary] = useState<CsvImportSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'upload' | 'preview' | 'summary'>('upload');
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setError('');
    setLoading(true);

    try {
      const p = await importApi.previewCsv(selected);
      setPreview(p);
      setStep('preview');
    } catch (err: any) {
      setError(err.message || 'Failed to parse CSV preview');
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteImport = async () => {
    if (!file) return;
    setLoading(true);
    setError('');

    try {
      const res = await importApi.executeCsv(file);
      setSummary(res);
      setStep('summary');
    } catch (err: any) {
      setError(err.message || 'Failed to execute CSV import');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadTemplate = () => {
    window.open(importApi.downloadTemplate(), '_blank');
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    setSummary(null);
    setStep('upload');
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-0">

      {/* ─── STEP PROGRESS STRIP (#f5f6f7 chrome band) ─── */}
      <section className="bg-[#f5f6f7] border-b border-[#e1e4e8] py-3 px-6">
        <div className="max-w-7xl mx-auto flex items-center gap-8 text-[13px]">
          <div className={`flex items-center gap-2 font-medium ${step === 'upload' ? 'text-[#0057d2]' : 'text-[#223548]'}`}>
            <span className={`w-5 h-5 rounded-[4px] flex items-center justify-center text-[11px] ${step === 'upload' ? 'bg-[#0057d2] text-white' : 'bg-[#d8dcde] text-[#223548]'}`}>1</span>
            <span>Upload File</span>
          </div>
          <span className="text-[#8997a5]">/</span>
          <div className={`flex items-center gap-2 font-medium ${step === 'preview' ? 'text-[#0057d2]' : 'text-[#545454]'}`}>
            <span className={`w-5 h-5 rounded-[4px] flex items-center justify-center text-[11px] ${step === 'preview' ? 'bg-[#0057d2] text-white' : 'bg-[#d8dcde] text-[#545454]'}`}>2</span>
            <span>Schema Validation & Preview</span>
          </div>
          <span className="text-[#8997a5]">/</span>
          <div className={`flex items-center gap-2 font-medium ${step === 'summary' ? 'text-[#0057d2]' : 'text-[#545454]'}`}>
            <span className={`w-5 h-5 rounded-[4px] flex items-center justify-center text-[11px] ${step === 'summary' ? 'bg-[#0057d2] text-white' : 'bg-[#d8dcde] text-[#545454]'}`}>3</span>
            <span>Reconciliation Summary</span>
          </div>
        </div>
      </section>

      {/* ─── MAIN WIZARD ZONE (#ffffff canvas ground) ─── */}
      <section className="bg-[#ffffff] py-8 px-6">
        <div className="max-w-7xl mx-auto">
          {step === 'upload' && (
            <div className="max-w-2xl mx-auto mb-3 flex items-center justify-between">
              <span className="text-[12px] font-medium text-slate-500">
                Bulk Asset Import (.csv)
              </span>
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="inline-flex items-center gap-2 px-3 py-1.5 text-[12px] font-semibold text-slate-700 bg-white border border-[#e6e8eb] hover:bg-slate-50 hover:border-slate-300 hover:text-slate-900 rounded-md shadow-xs transition-all duration-150 cursor-pointer group active:scale-[0.98]"
              >
                <Download className="h-3.5 w-3.5 text-slate-400 group-hover:text-blue-600 transition-colors" />
                <span>CSV Template</span>
              </button>
            </div>
          )}

          {error && (
            <div className="mb-6 flex items-start gap-2.5 rounded-[8px] bg-[#fff0f2] border border-[#f5b8c0] p-4 text-[14px] text-[#ba0517]">
              <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {step === 'upload' && (
            <div className="max-w-2xl mx-auto">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#c2c8cf] hover:border-[#0057d2] rounded-[8px] p-12 text-center bg-[#f5f6f7] hover:bg-[#ebf8ff]/50 transition-colors cursor-pointer"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  accept=".csv"
                  className="hidden"
                />
                <div className="w-12 h-12 rounded-[6px] bg-[#ebf8ff] text-[#0057d2] flex items-center justify-center mx-auto mb-4">
                  {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : <Upload className="h-6 w-6" />}
                </div>
                <h3 className="text-[18px] font-semibold text-[#000000]">
                  Select CSV File to Import
                </h3>
                <p className="mt-1 text-[14px] text-[#475e75]">
                  Click to browse or drag and drop your spreadsheet file here
                </p>
                <div className="mt-4 text-[12px] text-[#545454]">
                  Required headers: <span className="font-mono text-[#000000]">hostname, primary_ip, asset_type</span>
                </div>
              </div>
            </div>
          )}

          {step === 'preview' && preview && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-[#ebf8ff] border border-[#b9e2fe] rounded-[8px]">
                <div className="flex items-center gap-3">
                  <FileSpreadsheet className="h-6 w-6 text-[#0057d2]" />
                  <div>
                    <div className="font-semibold text-[15px] text-[#000000]">File: {file?.name}</div>
                    <div className="text-[13px] text-[#475e75]">
                      {preview.total_rows} records identified • {preview.detected_headers.length} columns detected
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={reset}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[12px] font-semibold text-slate-700 bg-white border border-[#e6e8eb] hover:bg-slate-50 hover:border-slate-300 rounded-lg shadow-xs transition-colors cursor-pointer"
                  >
                    Choose Another File
                  </button>
                  <button
                    onClick={handleExecuteImport}
                    disabled={loading}
                    className="inline-flex items-center gap-2 px-4 py-2 text-[12px] font-semibold text-white bg-[#181929] hover:bg-[#26273f] rounded-lg shadow-xs transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                    <span>Confirm & Ingest Assets</span>
                  </button>
                </div>
              </div>

              {/* Data Preview Table */}
              <div className="border border-[#d8dcde] rounded-[8px] overflow-hidden">
                <div className="bg-[#f5f6f7] px-4 py-2.5 border-b border-[#d8dcde] font-semibold text-[13px] text-[#000000]">
                  Sample Records Preview (First 5 Rows)
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead className="bg-[#f5f6f7] text-[#545454] border-b border-[#d8dcde]">
                      <tr>
                        {preview.detected_headers.map((h: string, i: number) => (
                          <th key={i} className="py-2.5 px-3 font-medium font-mono text-[12px] text-[#000000]">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e1e4e8]">
                      {preview.preview_rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-[#f5f6f7]">
                          {preview.detected_headers.map((h: string, cIdx: number) => (
                            <td key={cIdx} className="py-2.5 px-3 font-mono text-[12px] text-[#223548]">
                              {row.data[h] !== undefined ? String(row.data[h]) : '—'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {step === 'summary' && summary && (
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="bg-[#ffffff] border border-[#d8dcde] rounded-[8px] p-6 text-center">
                <div className="w-12 h-12 rounded-[6px] bg-[#e8f5e9] text-[#107e3e] flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h2 className="text-[22px] font-semibold text-[#000000]">
                  Import Processing Completed
                </h2>
                <p className="mt-1 text-[14px] text-[#475e75]">
                  The reconciliation engine matched records against existing assets.
                </p>

                <div className="grid grid-cols-4 gap-4 mt-6 pt-6 border-t border-[#e1e4e8]">
                  <div className="p-3 bg-[#f5f6f7] rounded-[6px]">
                    <div className="text-[12px] text-[#545454]">Total Processed</div>
                    <div className="text-[20px] font-semibold text-[#000000]">{summary.total_processed}</div>
                  </div>
                  <div className="p-3 bg-[#e8f5e9] rounded-[6px]">
                    <div className="text-[12px] text-[#107e3e]">Created</div>
                    <div className="text-[20px] font-semibold text-[#107e3e]">{summary.created_count}</div>
                  </div>
                  <div className="p-3 bg-[#ebf8ff] rounded-[6px]">
                    <div className="text-[12px] text-[#0057d2]">Updated</div>
                    <div className="text-[20px] font-semibold text-[#0057d2]">{summary.updated_count}</div>
                  </div>
                  <div className="p-3 bg-[#ffebee] rounded-[6px]">
                    <div className="text-[12px] text-[#ba0517]">Errors</div>
                    <div className="text-[20px] font-semibold text-[#ba0517]">{summary.error_count}</div>
                  </div>
                </div>

                <div className="mt-8 flex justify-center gap-3">
                  <button
                    onClick={reset}
                    className="inline-flex items-center gap-2 px-4 py-2 text-[12px] font-semibold text-slate-700 bg-white border border-[#e6e8eb] hover:bg-slate-50 hover:border-slate-300 rounded-lg shadow-xs transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Import Another File</span>
                  </button>
                  <a
                    href="/assets"
                    className="inline-flex items-center gap-2 px-4 py-2 text-[12px] font-semibold text-white bg-[#181929] hover:bg-[#26273f] rounded-lg shadow-xs transition-colors cursor-pointer"
                  >
                    <span>View Asset Inventory</span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

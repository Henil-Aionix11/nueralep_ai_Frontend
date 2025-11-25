'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2, Download, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useChatStore } from '@/store/chatStore';
import { cn } from '@/lib/utils/cn';
import { tenantsApi } from '@/lib/api/tenants';

const MIN_WIDTH = 300;
const MAX_WIDTH = 820;
const COLLAPSED_WIDTH = 72;

export default function DatasetPreviewPanel() {
  const panelRef = useRef<HTMLDivElement>(null);
  const [isResizing, setIsResizing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const {
    datasetPreview,
    datasetLoading,
    fetchDatasetPreview,
    datasetUploadLoading,
    previewPanelWidth,
    setDatasetPanelWidth,
    isPreviewPanelCollapsed,
    toggleDatasetPanel,
  } = useChatStore((state) => ({
    datasetPreview: state.datasetPreview,
    datasetLoading: state.datasetLoading,
    fetchDatasetPreview: state.fetchDatasetPreview,
    datasetUploadLoading: state.datasetUploadLoading,
    previewPanelWidth: state.previewPanelWidth,
    setDatasetPanelWidth: state.setDatasetPanelWidth,
    isPreviewPanelCollapsed: state.isPreviewPanelCollapsed,
    toggleDatasetPanel: state.toggleDatasetPanel,
  }));

  useEffect(() => {
    fetchDatasetPreview();
  }, [fetchDatasetPreview]);

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (event: MouseEvent) => {
      if (!panelRef.current) return;
      const panelRight = panelRef.current.getBoundingClientRect().right;
      const newWidth = panelRight - event.clientX;
      const constrainedWidth = Math.min(
        Math.max(newWidth, MIN_WIDTH),
        MAX_WIDTH
      );
      setDatasetPanelWidth(constrainedWidth);
    };

    const stopResizing = () => setIsResizing(false);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', stopResizing);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [isResizing, setDatasetPanelWidth]);

  const startResizing = (event: React.MouseEvent<HTMLDivElement>) => {
    if (isPreviewPanelCollapsed) return;
    event.preventDefault();
    event.stopPropagation();
    setIsResizing(true);
  };

  const metadata = datasetPreview?.metadata;
  const previewTable = metadata?.preview;

  const formatDate = (value?: string) => {
    if (!value) return '--';
    return new Date(value).toLocaleString();
  };

  const handleDownload = async () => {
    if (!metadata || isDownloading) return;
    try {
      setIsDownloading(true);
      const blob = await tenantsApi.downloadDataset();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = metadata.original_name || 'dataset';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download dataset:', error);
      toast.error('Could not download dataset');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <aside
      ref={panelRef}
      className={cn(
        'relative flex h-full flex-col border-l border-gray-100 bg-white shadow-[0_12px_30px_rgba(15,23,42,0.05)] transition-[width] duration-200 ease-out',
        isPreviewPanelCollapsed && 'items-center'
      )}
      style={{
        width: isPreviewPanelCollapsed ? COLLAPSED_WIDTH : previewPanelWidth,
      }}
    >
      <div className="flex w-full items-center justify-between border-b border-gray-100 px-4 py-3">
        {!isPreviewPanelCollapsed && (
          <div>
            <p className="text-sm font-semibold text-gray-900">Dataset preview</p>
            <p className="text-xs text-gray-500">
              {metadata ? `Updated ${formatDate(metadata.uploaded_at)}` : 'Upload a CSV/XLSX to view rows'}
            </p>
          </div>
        )}

        <div className="flex items-center">
          <button
            type="button"
            onClick={toggleDatasetPanel}
            className="rounded-full border border-gray-200 bg-white px-2 py-1 text-xs font-semibold text-gray-500 transition-all hover:border-gray-300 hover:text-gray-900"
            aria-label={isPreviewPanelCollapsed ? 'Expand dataset preview' : 'Collapse dataset preview'}
          >
            {isPreviewPanelCollapsed ? '>>' : '<<'}
          </button>
        </div>
      </div>

      {isPreviewPanelCollapsed ? null : (
        <div className="flex-1 overflow-hidden p-4">
          <div className="flex flex-col h-full rounded-3xl border border-gray-100 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.07)]">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-gray-900">Preview rows</p>
                <p className="text-xs text-gray-500">
                  {previewTable
                    ? `${previewTable.rows.length} rows · ${previewTable.columns.length} columns`
                    : metadata
                      ? 'No readable rows available'
                      : 'Upload a dataset to preview'}
                </p>
              </div>
              {metadata && (
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={isDownloading}
                  className="flex items-center gap-1 rounded-full border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-600 transition-all hover:border-gray-300 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-60"
                  title="Download dataset"
                >
                  {isDownloading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  <span>Download</span>
                </button>
              )}
            </div>

            {datasetUploadLoading && (
              <div className="mx-4 mt-3 flex items-center gap-2 rounded-xl border border-amber-100 bg-amber-50/60 px-3 py-2 text-xs text-amber-600">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Uploading dataset...
              </div>
            )}

            {datasetLoading && !metadata ? (
              <div className="flex flex-1 flex-col items-center justify-center text-sm text-gray-500">
                <Loader2 className="h-6 w-6 animate-spin mb-3" />
                Loading preview...
              </div>
            ) : metadata && previewTable && previewTable.columns.length > 0 ? (
              <div className="flex-1 overflow-auto scrollbar-thin px-4 py-3">
                <div className="overflow-auto rounded-2xl border border-gray-100">
                  <table className="min-w-full divide-y divide-gray-100 text-xs text-gray-700">
                    <thead className="bg-gray-50">
                      <tr>
                        {previewTable.columns.map((column) => (
                          <th
                            key={column}
                            className="px-3 py-2 text-left font-semibold uppercase tracking-wide text-[10px] text-gray-500"
                          >
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {previewTable.rows.map((row, rowIndex) => (
                        <tr key={rowIndex} className="hover:bg-gray-50/60">
                          {previewTable.columns.map((column) => (
                            <td key={column} className="px-3 py-2 align-top text-[11px] text-gray-700 whitespace-pre-wrap">
                              {row[column] ?? ''}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : metadata ? (
              <div className="flex flex-1 items-center justify-center px-5 py-8 text-sm text-gray-500">
                <div className="flex items-center gap-2 rounded-2xl border border-dashed border-gray-200 px-4 py-6">
                  <AlertCircle className="h-4 w-4 text-gray-400" />
                  No preview rows available for this file.
                </div>
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center px-5 py-8 text-center text-sm text-gray-500">
                <p className="font-semibold text-gray-900">No dataset uploaded yet</p>
                <p className="mt-2 text-xs text-gray-500">
                  Use the upload button next to the chat input to add a CSV or Excel file. The preview will appear here instantly.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {!isPreviewPanelCollapsed && (
        <div
          className={cn(
            'absolute top-0 -left-1 h-full w-2 cursor-col-resize select-none rounded-full transition-colors',
            isResizing ? 'bg-indigo-200' : 'bg-transparent hover:bg-indigo-100/70'
          )}
          onMouseDown={startResizing}
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize dataset preview"
        />
      )}
    </aside>
  );
}


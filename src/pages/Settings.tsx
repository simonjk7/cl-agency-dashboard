import { useState, useRef } from 'react';
import { useAgency } from '../context/AgencyContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export function Settings() {
  const { data, setFixedCosts, exportData, importData, clearData } = useAgency();
  const [fixedCostsInput, setFixedCostsInput] = useState(data.fixedCosts.toString());
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFixedCostsChange = () => {
    const value = parseFloat(fixedCostsInput) || 0;
    setFixedCosts(value);
  };

  const handleExport = () => {
    const jsonData = exportData();
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `agency-data-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const success = importData(content);
      if (success) {
        setImportSuccess(true);
        setImportError('');
        setTimeout(() => setImportSuccess(false), 3000);
      } else {
        setImportError('Invalid file format. Please select a valid agency data export file.');
        setImportSuccess(false);
      }
    };
    reader.readAsText(file);

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      if (window.confirm('This will delete all clients, contractors, and settings. Are you absolutely sure?')) {
        clearData();
        setFixedCostsInput('0');
      }
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1">Manage your agency settings and data</p>
      </div>

      {/* Fixed Costs */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Fixed Costs</h3>
        <p className="text-gray-500 mb-4">
          Enter your monthly overhead costs (rent, tools, subscriptions, etc.) that are not included in contractor costs.
        </p>
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <Input
              label="Fixed Costs ($)"
              type="number"
              min="0"
              step="100"
              value={fixedCostsInput}
              onChange={(e) => setFixedCostsInput(e.target.value)}
              placeholder="0"
            />
          </div>
          <Button onClick={handleFixedCostsChange}>Save</Button>
        </div>
      </div>

      {/* Data Export/Import */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Data Backup</h3>
        <p className="text-gray-500 mb-4">
          Export your data to a JSON file for backup, or import a previous backup.
        </p>
        <div className="flex gap-4">
          <Button onClick={handleExport}>
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export Data
          </Button>
          <Button variant="secondary" onClick={handleImportClick}>
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Import Data
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
        {importError && (
          <p className="mt-3 text-sm text-red-600">{importError}</p>
        )}
        {importSuccess && (
          <p className="mt-3 text-sm text-green-600">Data imported successfully!</p>
        )}
      </div>

      {/* Data Summary */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Data Summary</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-3xl font-bold text-gray-900">{data.clients.length}</p>
            <p className="text-sm text-gray-500">Clients</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-3xl font-bold text-gray-900">{data.contractors.length}</p>
            <p className="text-sm text-gray-500">Contractors</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-3xl font-bold text-gray-900">
              ${data.fixedCosts.toLocaleString()}
            </p>
            <p className="text-sm text-gray-500">Fixed Costs/mo</p>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-red-200">
        <h3 className="text-lg font-semibold text-red-600 mb-4">Danger Zone</h3>
        <p className="text-gray-500 mb-4">
          Clear all data including clients, contractors, and settings. This action cannot be undone.
        </p>
        <Button variant="danger" onClick={handleClearData}>
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          Clear All Data
        </Button>
      </div>
    </div>
  );
}

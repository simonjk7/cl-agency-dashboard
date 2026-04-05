import { useState } from 'react';
import { useAgency } from '../context/AgencyContext';
import { Button } from '../components/ui/Button';
import { ContractorTable } from '../components/contractors/ContractorTable';
import { ContractorModal } from '../components/contractors/ContractorModal';
import type { Contractor } from '../types';

export function Contractors() {
  const { data, addContractor, updateContractor, deleteContractor } = useAgency();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContractor, setEditingContractor] = useState<Contractor | null>(null);

  const handleAdd = () => {
    setEditingContractor(null);
    setIsModalOpen(true);
  };

  const handleEdit = (contractor: Contractor) => {
    setEditingContractor(contractor);
    setIsModalOpen(true);
  };

  const handleSave = (contractorData: Omit<Contractor, 'id'> | Contractor) => {
    if ('id' in contractorData) {
      updateContractor(contractorData);
    } else {
      addContractor(contractorData);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this contractor?')) {
      deleteContractor(id);
    }
  };

  const activeContractors = data.contractors.filter(c => c.status === 'active');
  const totalCost = activeContractors.reduce((sum, c) => sum + c.monthlyRate, 0);
  const existingRoles = [...new Set(data.contractors.map(c => c.role))];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Contractors</h1>
          <p className="text-gray-500 mt-1">
            {activeContractors.length} active contractors · ${totalCost.toLocaleString()}/mo
          </p>
        </div>
        <Button onClick={handleAdd}>
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Contractor
        </Button>
      </div>

      <ContractorTable
        contractors={data.contractors}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <ContractorModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        contractor={editingContractor}
        existingRoles={existingRoles}
      />
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input, Select } from '../ui/Input';
import type { Contractor } from '../../types';

interface ContractorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (contractor: Omit<Contractor, 'id'> | Contractor) => void;
  contractor?: Contractor | null;
  existingRoles: string[];
}

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const commonRoles = [
  'Designer',
  'Developer',
  'Project Manager',
  'Copywriter',
  'Marketing Specialist',
  'SEO Specialist',
  'Account Manager',
  'Video Editor',
];

export function ContractorModal({ isOpen, onClose, onSave, contractor, existingRoles }: ContractorModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    monthlyRate: '',
    startDate: '',
    endDate: '',
    status: 'active' as Contractor['status'],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showCustomRole, setShowCustomRole] = useState(false);

  const allRoles = [...new Set([...commonRoles, ...existingRoles])].sort();

  useEffect(() => {
    if (contractor) {
      setFormData({
        name: contractor.name,
        role: contractor.role,
        monthlyRate: contractor.monthlyRate.toString(),
        startDate: contractor.startDate,
        endDate: contractor.endDate || '',
        status: contractor.status,
      });
      setShowCustomRole(!allRoles.includes(contractor.role));
    } else {
      setFormData({
        name: '',
        role: '',
        monthlyRate: '',
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        status: 'active',
      });
      setShowCustomRole(false);
    }
    setErrors({});
  }, [contractor, isOpen]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.role.trim()) newErrors.role = 'Role is required';
    if (!formData.monthlyRate || parseFloat(formData.monthlyRate) <= 0) {
      newErrors.monthlyRate = 'Valid rate is required';
    }
    if (!formData.startDate) newErrors.startDate = 'Start date is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const contractorData = {
      name: formData.name.trim(),
      role: formData.role.trim(),
      monthlyRate: parseFloat(formData.monthlyRate),
      startDate: formData.startDate,
      endDate: formData.endDate || undefined,
      status: formData.status,
    };

    if (contractor) {
      onSave({ ...contractorData, id: contractor.id });
    } else {
      onSave(contractorData);
    }
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={contractor ? 'Edit Contractor' : 'Add Contractor'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          error={errors.name}
          placeholder="John Smith"
        />

        {showCustomRole ? (
          <div>
            <Input
              label="Role"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              error={errors.role}
              placeholder="Enter custom role"
            />
            <button
              type="button"
              className="text-sm text-blue-600 hover:text-blue-700 mt-1"
              onClick={() => setShowCustomRole(false)}
            >
              Choose from list
            </button>
          </div>
        ) : (
          <div>
            <Select
              label="Role"
              options={[
                { value: '', label: 'Select a role...' },
                ...allRoles.map(r => ({ value: r, label: r })),
              ]}
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            />
            {errors.role && <p className="mt-1 text-sm text-red-600">{errors.role}</p>}
            <button
              type="button"
              className="text-sm text-blue-600 hover:text-blue-700 mt-1"
              onClick={() => setShowCustomRole(true)}
            >
              Add custom role
            </button>
          </div>
        )}

        <Input
          label="Monthly Rate ($)"
          type="number"
          min="0"
          step="100"
          value={formData.monthlyRate}
          onChange={(e) => setFormData({ ...formData, monthlyRate: e.target.value })}
          error={errors.monthlyRate}
          placeholder="3000"
        />
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Start Date"
            type="date"
            value={formData.startDate}
            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
            error={errors.startDate}
          />
          <Input
            label="End Date (optional)"
            type="date"
            value={formData.endDate}
            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
          />
        </div>
        <Select
          label="Status"
          options={statusOptions}
          value={formData.status}
          onChange={(e) => setFormData({ ...formData, status: e.target.value as Contractor['status'] })}
        />
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {contractor ? 'Save Changes' : 'Add Contractor'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

import { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input, Select } from '../ui/Input';
import type { Client } from '../../types';

interface ClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (client: Omit<Client, 'id'> | Client) => void;
  client?: Client | null;
}

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'prospect', label: 'Prospect' },
  { value: 'churned', label: 'Churned' },
];

export function ClientModal({ isOpen, onClose, onSave, client }: ClientModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    monthlyRetainer: '',
    startDate: '',
    endDate: '',
    status: 'active' as Client['status'],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (client) {
      setFormData({
        name: client.name,
        monthlyRetainer: client.monthlyRetainer.toString(),
        startDate: client.startDate,
        endDate: client.endDate || '',
        status: client.status,
      });
    } else {
      setFormData({
        name: '',
        monthlyRetainer: '',
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        status: 'active',
      });
    }
    setErrors({});
  }, [client, isOpen]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.monthlyRetainer || parseFloat(formData.monthlyRetainer) <= 0) {
      newErrors.monthlyRetainer = 'Valid retainer amount is required';
    }
    if (!formData.startDate) newErrors.startDate = 'Start date is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const clientData = {
      name: formData.name.trim(),
      monthlyRetainer: parseFloat(formData.monthlyRetainer),
      startDate: formData.startDate,
      endDate: formData.endDate || undefined,
      status: formData.status,
    };

    if (client) {
      onSave({ ...clientData, id: client.id });
    } else {
      onSave(clientData);
    }
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={client ? 'Edit Client' : 'Add Client'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Client Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          error={errors.name}
          placeholder="Acme Corp"
        />
        <Input
          label="Monthly Retainer ($)"
          type="number"
          min="0"
          step="100"
          value={formData.monthlyRetainer}
          onChange={(e) => setFormData({ ...formData, monthlyRetainer: e.target.value })}
          error={errors.monthlyRetainer}
          placeholder="5000"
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
          onChange={(e) => setFormData({ ...formData, status: e.target.value as Client['status'] })}
        />
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {client ? 'Save Changes' : 'Add Client'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

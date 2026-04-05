import { useState } from 'react';
import { useAgency } from '../context/AgencyContext';
import { Button } from '../components/ui/Button';
import { ClientTable } from '../components/clients/ClientTable';
import { ClientModal } from '../components/clients/ClientModal';
import type { Client } from '../types';

export function Clients() {
  const { data, addClient, updateClient, deleteClient } = useAgency();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  const handleAdd = () => {
    setEditingClient(null);
    setIsModalOpen(true);
  };

  const handleEdit = (client: Client) => {
    setEditingClient(client);
    setIsModalOpen(true);
  };

  const handleSave = (clientData: Omit<Client, 'id'> | Client) => {
    if ('id' in clientData) {
      updateClient(clientData);
    } else {
      addClient(clientData);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this client?')) {
      deleteClient(id);
    }
  };

  const totalRevenue = data.clients
    .filter(c => c.status === 'active')
    .reduce((sum, c) => sum + c.monthlyRetainer, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Clients</h1>
          <p className="text-gray-500 mt-1">
            {data.clients.filter(c => c.status === 'active').length} active clients · ${totalRevenue.toLocaleString()}/mo
          </p>
        </div>
        <Button onClick={handleAdd}>
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Client
        </Button>
      </div>

      <ClientTable
        clients={data.clients}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <ClientModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        client={editingClient}
      />
    </div>
  );
}

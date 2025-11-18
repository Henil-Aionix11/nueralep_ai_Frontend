'use client';

import { useState } from 'react';
import { useTenants } from '@/lib/hooks/useTenants';
import { tenantsApi } from '@/lib/api/tenants';
import { TenantModal } from './TenantModal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { Card } from '@/components/ui/Card';
import { Tenant, TenantFormData, ModalMode } from '@/lib/types/tenant';
import { Plus, Eye, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export function TenantsManagement() {
  const { tenants, loading, refetch } = useTenants();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>('create');
  const [selectedTenant, setSelectedTenant] = useState<Tenant | undefined>();
  const [deleteLoading, setDeleteLoading] = useState<number | null>(null);

  const handleCreate = () => {
    setModalMode('create');
    setSelectedTenant(undefined);
    setModalOpen(true);
  };

  const handleEdit = (tenant: Tenant) => {
    setModalMode('edit');
    setSelectedTenant(tenant);
    setModalOpen(true);
  };

  const handleView = (tenant: Tenant) => {
    setModalMode('view');
    setSelectedTenant(tenant);
    setModalOpen(true);
  };

  const handleSubmit = async (data: TenantFormData) => {
    try {
      if (modalMode === 'create') {
        const response = await tenantsApi.create({
          name: data.name,
          email: data.email,
          password: data.password!,
          country: data.country,
          agent_names: data.agent_names,
        });
        

        toast.success(response.message || 'Tenant created successfully!');
        
      } else if (modalMode === 'edit' && selectedTenant) {
        const response = await tenantsApi.update(selectedTenant.id, {
          name: data.name,
          country: data.country,
          agent_names: data.agent_names,
        });
        

        toast.success(response.message || 'Tenant updated successfully!');
      }

      await refetch();
      setModalOpen(false);
      
    } catch (error: any) {
      console.error('Submit error:', error);
      const errorMessage = error.response?.data?.message || 'Operation failed';
      toast.error(errorMessage);
      throw error;
    }
  };

  const handleDelete = async (tenant: Tenant) => {
    if (!confirm(`Are you sure you want to delete "${tenant.name}"?`)) {
      return;
    }

    try {
      setDeleteLoading(tenant.id);
      const response = await tenantsApi.delete(tenant.id);
      

      toast.success(response.message || 'Tenant deleted successfully!');
      
      await refetch();
    } catch (error: any) {
      console.error('Delete error:', error);
      const errorMessage = error.response?.data?.message || 'Delete failed';
      toast.error(errorMessage);
    } finally {
      setDeleteLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tenants</h1>
          <p className="mt-1 text-sm text-gray-500">
            {tenants.length} {tenants.length === 1 ? 'organization' : 'organizations'}
          </p>
        </div>
        <Button onClick={handleCreate} className="flex items-center space-x-2">
          <Plus className="h-4 w-4" />
          <span>Create Tenant</span>
        </Button>
      </div>

      {/* Tenants Table */}
      <Card padding="none">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Tenant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Country
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Agents
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {tenants.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-sm text-gray-500">
                    No tenants found. Create your first tenant to get started.
                  </td>
                </tr>
              ) : (
                tenants.map((tenant) => (
                  <tr key={tenant.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="font-medium text-gray-900">{tenant.name}</div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="text-sm text-gray-600">{tenant.email}</div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="text-sm text-gray-600">{tenant.country}</div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <Badge variant={tenant.is_active ? 'success' : 'warning'}>
                        ● {tenant.is_active ? 'Active' : 'Invited'}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="text-sm text-gray-600">
                        {tenant.agents.length} {tenant.agents.length === 1 ? 'agent' : 'agents'}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleView(tenant)}
                          className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                          title="View details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(tenant)}
                          className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-blue-600"
                          title="Edit tenant"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(tenant)}
                          disabled={deleteLoading === tenant.id}
                          className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-red-600 disabled:opacity-50"
                          title="Delete tenant"
                        >
                          {deleteLoading === tenant.id ? (
                            <Spinner size="sm" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Tenant Modal */}
      <TenantModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        mode={modalMode}
        tenant={selectedTenant}
        onSubmit={handleSubmit}
      />
    </div>
  );
}

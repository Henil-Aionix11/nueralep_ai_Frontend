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
import { Plus, Eye, Pencil, Trash2, Users } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils/cn';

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
          end_date: data.end_date,
        });


        toast.success(response.message || 'Tenant created successfully!');

      } else if (modalMode === 'edit' && selectedTenant) {
        const response = await tenantsApi.update(selectedTenant.id, {
          name: data.name,
          country: data.country,
          agent_names: data.agent_names,
          end_date: data.end_date, 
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
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Tenants</h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage your organization's tenants and their access permissions.
          </p>
        </div>
        <Button
          onClick={handleCreate}
          className="flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Create Tenant</span>
        </Button>
      </div>

      {/* Stats Overview (Optional - adding for premium feel) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="text-sm font-medium text-gray-500">Total Tenants</div>
          <div className="mt-2 text-3xl font-bold text-gray-900">{tenants.length}</div>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="text-sm font-medium text-gray-500">Active Tenants</div>
          <div className="mt-2 text-3xl font-bold text-green-600">
            {tenants.filter(t => t.is_active).length}
          </div>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="text-sm font-medium text-gray-500">Total Agents</div>
          <div className="mt-2 text-3xl font-bold text">
            {tenants.reduce((acc, t) => acc + t.agents.length, 0)}
          </div>
        </div>
      </div>

      {/* Tenants Table */}
      <div className="rounded-2xl border border-gray-100 bg-white shadow-xl shadow-gray-200/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50/50 border-b border-gray-100">
              <tr>
                <th className="px-8 py-5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Tenant Details
                </th>
                <th className="px-6 py-5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Location
                </th>
                <th className="px-6 py-5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Status
                </th>
                <th className="px-6 py-5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Usage
                </th>
                <th className="px-8 py-5 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {tenants.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                        <Users className="h-6 w-6 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900">No tenants found</h3>
                      <p className="mt-1 text-gray-500 max-w-sm">
                        Get started by creating your first tenant organization to manage their access.
                      </p>
                      <Button onClick={handleCreate} variant="outline" className="mt-6">
                        Create Tenant
                      </Button>
                    </div>
                  </td>
                </tr>
              ) : (
                tenants.map((tenant) => (
                  <tr key={tenant.id} className="group hover:bg-gray-50/50 transition-colors duration-200">
                    <td className="px-8 py-5">
                      <div className="flex flex-col">
                        <span className="font-semibold text-gray-900 text-base">{tenant.name}</span>
                        <span className="text-sm text-gray-500">{tenant.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center text-sm text-gray-600">
                        <span className="inline-block w-2 h-2 rounded-full bg-gray-300 mr-2"></span>
                        {tenant.country}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <Badge
                        variant={tenant.is_active ? 'success' : 'warning'}
                        className={cn(
                          "px-3 py-1 rounded-full text-xs font-medium border",
                          tenant.is_active
                            ? "bg-green-50 text-green-700 border-green-200"
                            : "bg-yellow-50 text-yellow-700 border-yellow-200"
                        )}
                      >
                        {tenant.is_active ? 'Active' : 'Invited'}
                      </Badge>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-2 overflow-hidden">
                          {tenant.agents.slice(0, 3).map((agent, i) => (
                            <div key={i} className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-gray-100 flex items-center justify-center text-[10px] font-medium text-gray-600" title={agent.agent_name}>
                              {agent.agent_name[0]}
                            </div>
                          ))}
                          {tenant.agents.length > 3 && (
                            <div className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-gray-50 flex items-center justify-center text-[10px] font-medium text-gray-500">
                              +{tenant.agents.length - 3}
                            </div>
                          )}
                        </div>
                        <span className="text-xs text-gray-500 font-medium">
                          {tenant.agents.length} agents
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-end space-x-1">
                        <button
                          onClick={() => handleView(tenant)}
                          className="p-2 rounded-lg text-gray-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                          title="View details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(tenant)}
                          className="p-2 rounded-lg text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                          title="Edit tenant"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(tenant)}
                          disabled={deleteLoading === tenant.id}
                          className="p-2 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors disabled:opacity-50"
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
      </div>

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

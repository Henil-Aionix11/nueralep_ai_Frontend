'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { AVAILABLE_AGENTS } from '@/lib/constants/agents';
import { COUNTRIES } from '@/lib/constants/countries';
import { Tenant, TenantFormData, ModalMode } from '@/lib/types/tenant';
import { format } from 'date-fns';
import { cn } from '@/lib/utils/cn';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { format as formatDate } from 'date-fns';

interface TenantModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: ModalMode;
  tenant?: Tenant;
  onSubmit: (data: TenantFormData) => Promise<void>;
}

export function TenantModal({ isOpen, onClose, mode, tenant, onSubmit }: TenantModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedAgents, setSelectedAgents] = useState<string[]>([]);

  const isReadOnly = mode === 'view';
  const isCreate = mode === 'create';

  const title = {
    create: 'Create New Tenant',
    edit: 'Edit Tenant',
    view: 'Tenant Details',
  }[mode];

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<TenantFormData>({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      country: 'India',
      agent_names: [],
      end_date: '',
    },
  });

  // Initialize form with tenant data for edit/view mode
  useEffect(() => {
    if (tenant && (mode === 'edit' || mode === 'view')) {
      reset({
        name: tenant.name,
        email: tenant.email,
        country: tenant.country,
        agent_names: tenant.agents.map((a) => a.agent_name),
        end_date: tenant.end_date ? tenant.end_date.slice(0, 10) : '',
      });
      setSelectedAgents(tenant.agents.map((a) => a.agent_name));
    } else if (mode === 'create') {
      reset({
        name: '',
        email: '',
        password: '',
        country: 'India',
        agent_names: [],
        end_date: '',
      });
      setSelectedAgents([]);
    }
  }, [tenant, mode, reset]);

  const handleAgentToggle = (agentName: string) => {
    if (isReadOnly) return;

    setSelectedAgents((prev) =>
      prev.includes(agentName)
        ? prev.filter((name) => name !== agentName)
        : [...prev, agentName]
    );
  };

  const onFormSubmit = async (data: TenantFormData) => {
    if (isReadOnly) return;

    try {
     
      setIsLoading(true);
      await onSubmit({
        ...data,
        agent_names: selectedAgents,
        end_date: data.end_date,
      });
      onClose();
    } catch (error) {
      console.error('Form submission error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="lg">
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
        {/* Tenant Name */}
        <Input
          label="Tenant Name"
          placeholder="Acme Corp"
          disabled={isReadOnly}
          error={errors.name?.message}
          {...register('name', {
            required: 'Tenant name is required',
            minLength: {
              value: 2,
              message: 'Name must be at least 2 characters',
            },
          })}
          required
        />

        {/* Tenant Email */}
        <Input
          label="Tenant Email"
          type="email"
          placeholder="ops@acme.io"
          helperText="Used for login and onboarding"
          disabled={isReadOnly || !isCreate}
          error={errors.email?.message}
          {...register('email', {
            required: 'Email is required',
            pattern: {
              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
              message: 'Invalid email address',
            },
          })}
          required
        />

        {/* Password (only for create mode) */}
        {isCreate && (
          <Input
            label="Password"
            type="password"
            placeholder="Enter password"
            helperText="A login link and password can be sent from your backend."
            error={errors.password?.message}
            {...register('password', {
              required: isCreate ? 'Password is required' : false,
              minLength: {
                value: 8,
                message: 'Password must be at least 8 characters',
              },
            })}
            required={isCreate}
          />
        )}

        {/* Country */}
        <Select
          label="Country"
          disabled={isReadOnly}
          options={COUNTRIES.map((country) => ({
            value: country,
            label: country,
          }))}
          {...register('country', {
            required: 'Country is required',
          })}
          required
        />

        {/* Tenant End Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tenant End Date
            {!isReadOnly && <span className="ml-1 text-accent-red">*</span>}
          </label>
          {isReadOnly ? (
            <div className="text-gray-700">
              {tenant?.end_date
                ? format(new Date(tenant.end_date), 'MMM dd, yyyy')
                : 'No expiry'}
            </div>
          ) : (
            
<DatePicker
  selected={watch('end_date') ? new Date(watch('end_date')!) : null}
  onChange={(date: Date | null) =>
    setValue('end_date', date ? formatDate(date, 'yyyy-MM-dd') : '')
  }
  dateFormat="yyyy-MM-dd"
  minDate={new Date()}
  showMonthDropdown
  showYearDropdown
  dropdownMode="scroll"
  className="mt-1 w-full rounded border-gray-300 shadow-sm px-3 py-2"
  placeholderText="Select end date"
  disabled={isReadOnly}
/>
  


          )}
          {errors.end_date?.message && (
            <p className="mt-1 text-xs text-accent-red">{errors.end_date.message}</p>
          )}
        </div>

        {/* Agents Section */}
        <div>
          <label className="mb-3 block text-sm font-medium text-gray-700">
            Agents
            {!isReadOnly && <span className="ml-1 text-accent-red">*</span>}
          </label>
          <p className="mb-3 text-sm text-gray-500">
            {isReadOnly
              ? "Selected agents for this tenant"
              : "Select which agents this tenant can use"}
          </p>

          {isReadOnly ? (
            <div className="flex flex-wrap gap-2">
              {tenant?.agents && tenant.agents.length > 0 ? (
                tenant.agents.map((agent) => (
                  <span
                    className="inline-flex items-center rounded-full border border-gray-300 bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700"
                    key={agent.id || agent.agent_name}
                  >
                    {agent.agent_name}
                  </span>
                ))
              ) : (
                <span className="text-sm text-gray-400">No agents assigned</span>
              )}
            </div>
          ) : (
            <>
              <div className="max-h-64 overflow-y-auto rounded-lg border border-gray-200 bg-gray-50 p-3">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {AVAILABLE_AGENTS.map((agent) => (
                    <label
                      key={agent.id}
                      className={cn(
                        'flex cursor-pointer items-start space-x-2 rounded-md border bg-white p-2.5 transition-all',
                        selectedAgents.includes(agent.name)
                          ? 'border-gray-900 bg-gray-50'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50',
                        isReadOnly && 'cursor-default opacity-75'
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={selectedAgents.includes(agent.name)}
                        onChange={() => handleAgentToggle(agent.name)}
                        disabled={isReadOnly}
                        className="mt-0.5 h-4 w-4 flex-shrink-0 rounded border-gray-300 text-gray-900 focus:ring-2 focus:ring-gray-500 disabled:cursor-not-allowed"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-gray-900">{agent.name}</div>
                        <div className="text-xs text-gray-500">{agent.description}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-gray-600">
                  {selectedAgents.length} {selectedAgents.length === 1 ? 'agent' : 'agents'} selected
                </span>
                {selectedAgents.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedAgents([])}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    Clear all
                  </button>
                )}
              </div>
              {selectedAgents.length === 0 && (
                <p className="mt-2 text-sm text-accent-red">
                  Please select at least one agent
                </p>
              )}
            </>
          )}
        </div>

        {/* View Mode - Show Additional Info */}
        {isReadOnly && tenant && (
          <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Status</span>
              <Badge variant={tenant.is_active ? 'success' : 'warning'}>
                {tenant.is_active ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Created</span>
              <span className="text-sm text-gray-600">
                {format(new Date(tenant.created_at), 'MMM dd, yyyy')}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Updated</span>
              <span className="text-sm text-gray-600">
                {format(new Date(tenant.updated_at), 'MMM dd, yyyy')}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">End Date</span>
              <span className="text-sm text-gray-600">
                {tenant.end_date ? format(new Date(tenant.end_date), 'MMM dd, yyyy') : 'No expiry'}
              </span>
            </div>
          </div>
        )}

        {/* Form Actions */}
        <div className="flex justify-end space-x-3 border-t border-gray-200 pt-6">
          <Button type="button" variant="outline" onClick={onClose}>
            {isReadOnly ? 'Close' : 'Cancel'}
          </Button>
          {!isReadOnly && (
            <Button type="submit" isLoading={isLoading} disabled={selectedAgents.length === 0}>
              {isCreate ? 'Create Tenant' : 'Update Tenant'}
            </Button>
          )}
        </div>
      </form>
    </Modal>
  );
}

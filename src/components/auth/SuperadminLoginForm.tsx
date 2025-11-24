'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';
import { Lock, Mail, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export function SuperadminLoginForm() {
  const router = useRouter();
  const { loginSuperadmin } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: { email: string; password: string }) => {
    try {
      setIsLoading(true);
      setLoginError(null);

      const success = await loginSuperadmin(data);

      if (success) {
        router.push('/dashboard');
      } else {
        setLoginError('Login failed. Please check your credentials.');
        setIsLoading(false);
      }
    } catch (error: any) {
      console.error('Login error:', error);
      setIsLoading(false);

      let errorMessage = 'Login failed. Please check your credentials.';

      if (error.response?.data?.detail) {
        errorMessage = error.response.data.detail;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.status === 401) {
        errorMessage = 'Invalid email or password';
      } else if (error.response?.status === 403) {
        errorMessage = 'Access denied. Superadmin only.';
      } else if (error.message === 'Network Error') {
        errorMessage = 'Cannot connect to server. Please check your connection.';
      }

      setLoginError(errorMessage);
      toast.error(errorMessage);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Error Alert */}
      {loginError && (
        <div className="rounded-xl bg-red-50 p-4 flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
          <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-800 font-medium">{loginError}</p>
        </div>
      )}

      {/* Email Input */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-gray-700 ml-1">Email Address</label>
        <div className="relative group">
          <Mail className="absolute left-3.5 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-black transition-colors" />
          <input
            type="email"
            placeholder="admin@nueralep.com"
            className={`w-full rounded-xl border bg-gray-50 px-4 py-3 pl-11 text-sm outline-none transition-all focus:bg-white focus:ring-2 ${errors.email
                ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
                : 'border-gray-200 focus:border-black focus:ring-gray-100'
              }`}
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address',
              },
            })}
            autoComplete="email"
          />
        </div>
        {errors.email && (
          <p className="text-xs text-red-500 ml-1">{errors.email.message}</p>
        )}
      </div>

      {/* Password Input */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-gray-700 ml-1">Password</label>
        <div className="relative group">
          <Lock className="absolute left-3.5 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-black transition-colors" />
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter your password"
            className={`w-full rounded-xl border bg-gray-50 px-4 py-3 pl-11 pr-11 text-sm outline-none transition-all focus:bg-white focus:ring-2 ${errors.password
                ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
                : 'border-gray-200 focus:border-black focus:ring-gray-100'
              }`}
            {...register('password', {
              required: 'Password is required',
              minLength: {
                value: 8,
                message: 'Password must be at least 8 characters',
              },
            })}
            autoComplete="current-password"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3.5 top-3.5 text-gray-400 hover:text-gray-600 transition-colors"
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>
        {errors.password && (
          <p className="text-xs text-red-500 ml-1">{errors.password.message}</p>
        )}
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full rounded-xl bg-black text-white py-3.5 font-semibold hover:bg-gray-800 transition-all active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed shadow-lg shadow-gray-200 mt-2"
      >
        {isLoading ? (
          <div className="flex items-center justify-center gap-2">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            <span>Signing in...</span>
          </div>
        ) : (
          'Sign In'
        )}
      </button>
    </form>
  );
}

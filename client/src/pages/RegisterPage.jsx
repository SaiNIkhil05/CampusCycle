import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { YEARS_OF_STUDY } from '../lib/constants';
import Logo from '../components/ui/Logo';

const schema = z
  .object({
    fullName: z.string().min(2, 'Full name is required'),
    email: z.string().email('Enter a valid email address'),
    college: z.string().min(2, 'College or university is required'),
    studentId: z.string().min(2, 'Student ID is required'),
    department: z.string().min(2, 'Department is required'),
    yearOfStudy: z.enum(YEARS_OF_STUDY),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Please confirm your password'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export default function RegisterPage() {
  const { register: signup } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { yearOfStudy: '1st Year' },
  });

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const { confirmPassword, ...payload } = values;
      await signup(payload);
      toast.success('Welcome to CampusCycle! Verify your college email to unlock your badge.');
      navigate('/dashboard/settings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] focus:bg-white focus:border-[#145C45] focus:ring-2 focus:ring-[#145C45]/10 outline-none px-3.5 py-2.5 text-sm transition-all';

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 cc-grid-bg">
      <div className="w-full max-w-3xl bg-white rounded-[32px] border border-[#E6ECE7] shadow-[0_24px_60px_-20px_rgba(20,92,69,0.16)] p-8 sm:p-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E6ECE7]">
          <div>
            <Logo size={30} />
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#17221D] mt-4">
              Join your campus community
            </h1>
            <p className="text-sm text-[#78847D] mt-1">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-[#145C45] hover:underline">
                Sign in
              </Link>
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-2xl bg-[#C8EF87]/35 border border-[#A7D95C]/40 px-4 py-2.5 text-xs font-semibold text-[#145C45] self-start">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            Student verification starts as Unverified
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#17221D] mb-1.5">Full Name</label>
            <input {...register('fullName')} placeholder="e.g. Aarav Mehta" className={inputClass} />
            {errors.fullName && <p className="text-xs text-rose-600 mt-1">{errors.fullName.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#17221D] mb-1.5">Email Address</label>
            <input type="email" {...register('email')} placeholder="you@university.edu" className={inputClass} />
            {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#17221D] mb-1.5">College / University</label>
            <input {...register('college')} placeholder="Greenfield Institute of Technology" className={inputClass} />
            {errors.college && <p className="text-xs text-rose-600 mt-1">{errors.college.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#17221D] mb-1.5">Student ID</label>
            <input {...register('studentId')} placeholder="GIT2025CS014" className={inputClass} />
            {errors.studentId && <p className="text-xs text-rose-600 mt-1">{errors.studentId.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#17221D] mb-1.5">Department</label>
            <input {...register('department')} placeholder="Computer Science" className={inputClass} />
            {errors.department && <p className="text-xs text-rose-600 mt-1">{errors.department.message}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#17221D] mb-1.5">Year of Study</label>
            <select {...register('yearOfStudy')} className={inputClass}>
              {YEARS_OF_STUDY.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#17221D] mb-1.5">Password</label>
            <input type="password" {...register('password')} placeholder="Min. 6 characters" className={inputClass} />
            {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#17221D] mb-1.5">Confirm Password</label>
            <input type="password" {...register('confirmPassword')} placeholder="Re-enter password" className={inputClass} />
            {errors.confirmPassword && <p className="text-xs text-rose-600 mt-1">{errors.confirmPassword.message}</p>}
          </div>

          <div className="sm:col-span-2 pt-3">
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#145C45] hover:bg-[#0F4735] disabled:opacity-60 text-white font-semibold text-sm py-3.5 shadow-[0_12px_24px_-10px_rgba(20,92,69,0.5)] transition-all"
            >
              {submitting ? 'Creating account...' : 'Create Student Account'}
              {!submitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

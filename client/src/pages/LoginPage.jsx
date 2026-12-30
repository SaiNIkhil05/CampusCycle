import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Lock, Mail, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../lib/api';
import Logo from '../components/ui/Logo';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  remember: z.boolean().optional(),
});

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { remember: true } });

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const user = await login(values.email, values.password);
      toast.success(`Welcome back, ${user.fullName.split(' ')[0]}!`);
      const nextPath = location.state?.from || (user.role === 'admin' ? '/admin' : '/dashboard');
      navigate(nextPath, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Sign in failed. Check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/forgot-password', { email: resetEmail });
      toast.info(data.message);
      setForgotOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Enter a valid email address.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 cc-grid-bg">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-white rounded-[32px] border border-[#E6ECE7] shadow-[0_24px_60px_-20px_rgba(20,92,69,0.16)] overflow-hidden">
        {/* Left editorial panel */}
        <div className="hidden lg:flex lg:col-span-5 bg-[#145C45] text-white p-10 flex-col justify-between relative overflow-hidden">
          <div className="absolute -bottom-20 -right-20 w-72 h-72 rounded-full bg-[#C8EF87]/20 blur-[80px]" />
          <Logo size={34} dark />
          <div className="relative space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#C8EF87]">
              <Sparkles className="w-3.5 h-3.5" /> Verified Student Network
            </span>
            <h2 className="font-display font-extrabold text-3xl leading-tight">
              Your campus essentials are just down the hall.
            </h2>
            <p className="text-sm text-white/75 leading-relaxed">
              Sign in to message fellow students, manage your listings, track exchange requests,
              and earn your Verified Student badge.
            </p>
          </div>
          <div className="relative rounded-2xl bg-white/8 border border-white/15 p-4 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#C8EF87]">Demo Quick Fill</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setValue('email', 'aarav.mehta@campus.edu');
                  setValue('password', 'Password123!');
                }}
                className="flex-1 text-xs font-semibold bg-white/12 hover:bg-white/20 rounded-xl py-2 transition-colors"
              >
                Student Demo
              </button>
              <button
                type="button"
                onClick={() => {
                  setValue('email', 'admin@campuscycle.edu');
                  setValue('password', 'AdminPassword123!');
                }}
                className="flex-1 text-xs font-semibold bg-[#C8EF87] text-[#145C45] hover:bg-[#b8e273] rounded-xl py-2 transition-colors"
              >
                Admin Demo
              </button>
            </div>
          </div>
        </div>

        {/* Right form */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center"
        >
          <h1 className="font-display font-extrabold text-3xl text-[#17221D]">Welcome back</h1>
          <p className="text-sm text-[#78847D] mt-1.5">
            New to CampusCycle?{' '}
            <Link to="/register" className="font-semibold text-[#145C45] hover:underline">
              Create your student account
            </Link>
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
            <div>
              <label className="block text-xs font-semibold text-[#17221D] mb-1.5">College Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#78847D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder="you@university.edu"
                  {...register('email')}
                  className="w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] focus:bg-white focus:border-[#145C45] focus:ring-2 focus:ring-[#145C45]/10 outline-none pl-10 pr-4 py-3 text-sm transition-all"
                />
              </div>
              {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#17221D]">Password</label>
                <button
                  type="button"
                  onClick={() => setForgotOpen((v) => !v)}
                  className="text-xs font-semibold text-[#145C45] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#78847D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="Enter your password"
                  {...register('password')}
                  className="w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] focus:bg-white focus:border-[#145C45] focus:ring-2 focus:ring-[#145C45]/10 outline-none pl-10 pr-11 py-3 text-sm transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#78847D] hover:text-[#17221D]"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>}
            </div>

            <label className="flex items-center gap-2 text-xs text-[#5A6760] cursor-pointer select-none">
              <input type="checkbox" {...register('remember')} className="rounded border-[#DCE5DE] text-[#145C45] focus:ring-[#145C45]" />
              Remember me on this device
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#145C45] hover:bg-[#0F4735] disabled:opacity-60 text-white font-semibold text-sm py-3.5 shadow-[0_12px_24px_-10px_rgba(20,92,69,0.5)] transition-all"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
              {!submitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {forgotOpen && (
            <form onSubmit={handleForgot} className="mt-5 p-4 rounded-2xl bg-[#F8FAF7] border border-[#E6ECE7] space-y-3">
              <p className="text-xs font-semibold text-[#17221D]">Reset password instructions</p>
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="Enter your campus email"
                  className="flex-1 rounded-xl border border-[#DCE5DE] bg-white px-3 py-2 text-sm outline-none focus:border-[#145C45]"
                />
                <button type="submit" className="rounded-xl bg-[#145C45] text-white text-xs font-semibold px-4 py-2">
                  Send
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
}

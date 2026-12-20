import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { motion, useReducedMotion } from 'framer-motion';
import { LogIn } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { businessConfig } from '@/config/business/business.config';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReduced = useReducedMotion();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const loggedInUser = await login(values.email, values.password);
      toast.success('Welcome back!');
      const defaultHome = loggedInUser?.role === 'kitchen' ? '/kds' : '/dashboard';
      const dest = location.state?.from?.pathname || defaultHome;
      navigate(dest, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-background)] p-4">
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: prefersReduced ? 0 : 0.2 }}
        className="w-full max-w-md"
      >
        <Card>
          <CardHeader className="text-center items-center">
            <img
              src={businessConfig.logoUrl}
              alt={businessConfig.businessName}
              className="h-12 w-12 rounded-[var(--radius-md)] mb-2"
            />
            <CardTitle className="text-xl">{businessConfig.businessName}</CardTitle>
            <CardDescription>Sign in to access your POS & Management workspace</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="admin@urbanroast.example.com" {...register('email')} />
                {errors.email && <p className="text-xs text-[var(--color-error)]">{errors.email.message}</p>}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link to="/forgot-password" className="text-xs text-[var(--color-primary)] hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <Input id="password" type="password" placeholder="••••••••" {...register('password')} />
                {errors.password && <p className="text-xs text-[var(--color-error)]">{errors.password.message}</p>}
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                <LogIn className="h-4 w-4" />
                {submitting ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

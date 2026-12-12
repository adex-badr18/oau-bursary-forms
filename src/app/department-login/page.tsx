'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/context/AuthContext';
import { ArrowLeft, Loader2, AlertCircle } from 'lucide-react';

export default function DepartmentLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const result = await login(email, password, 'department');
    setIsLoading(false);

    if (result.success) {
      window.location.href = '/department/dashboard';
    } else {
      setError(result.error || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center pb-2">
          <div className="flex justify-start">
            <Link href="/" className="inline-flex items-center text-xs text-gray-500 hover:text-gray-900 mb-2">
              <ArrowLeft className="w-3.5 h-3.5 mr-1" />
              Back to portal selection
            </Link>
          </div>
          <div className="flex flex-col items-center">
            <img
              src="/oau-crest.png"
              alt="OAU Crest"
              className="w-16 h-auto object-contain mb-2 drop-shadow-sm"
            />
            <span className="text-[11px] font-bold tracking-wider uppercase text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 mb-1">
              Obafemi Awolowo University
            </span>
            <CardTitle className="text-xl font-bold text-gray-900">Staff / Department Portal</CardTitle>
            <CardDescription className="text-xs text-gray-500 mt-1">
              Sign in with your institutional OAU credentials to create and track digital bursary requests.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Institutional Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="yourname@oauife.edu.ng"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>
          <div className="mt-4 p-3 bg-emerald-50 rounded-md border border-emerald-100 text-xs text-emerald-900">
            <p className="font-semibold mb-1">Demo Credentials:</p>
            <p>Email: <span className="font-mono">adeyemi.babatunde@oauife.edu.ng</span></p>
            <p>Password: <span className="font-mono">Staff@1234</span></p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FolderOpen, Lock, User } from 'lucide-react';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';

export const Login: React.FC = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!username || !password) {
      setError('Please enter both username and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(username, password);
    } catch (err: any) {
      setError(err.message || 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSelectDemo = (demoUser: string, demoPass: string) => {
    setUsername(demoUser);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-950 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.25),rgba(255,255,255,0))] px-4 relative overflow-hidden">
      
      {/* Decorative blurred backgrounds */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-brand-600/10 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-md bg-dark-900/40 backdrop-blur-xl border border-dark-800 p-8 rounded-3xl shadow-2xl relative z-10">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex p-4 bg-brand-900/30 border border-brand-500/20 rounded-2xl mb-4 text-brand-500">
            <FolderOpen className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white mb-2">
            Sign In to MMS
          </h2>
          <p className="text-sm text-dark-400">
            Manufacturing Management System for Furniture
          </p>
        </div>

        {/* Error Notification */}
        {error && (
          <Alert 
            type="error" 
            message={error} 
            className="mb-6" 
          />
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={submitting}
            placeholder="Enter username"
            icon={<User className="w-4 h-4 text-dark-500" />}
          />

          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={submitting}
            placeholder="••••••••"
            icon={<Lock className="w-4 h-4 text-dark-500" />}
          />

          <Button
            type="submit"
            isLoading={submitting}
            className="w-full py-3.5"
            size="lg"
          >
            Sign In
          </Button>
        </form>

        {/* Demo Accounts Panel */}
        <div className="mt-8 border-t border-dark-800/80 pt-6">
          <h3 className="text-xs font-bold text-dark-400 uppercase tracking-wider mb-3 text-center">
            Or Use Demo Accounts
          </h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => handleSelectDemo('admin', 'admin123')}
              className="bg-dark-950/40 hover:bg-dark-800 border border-dark-800 rounded-xl p-2.5 text-left text-dark-300 hover:text-white transition-colors duration-150 cursor-pointer"
            >
              <div className="font-semibold truncate">Administrator</div>
              <div className="text-[10px] text-dark-500">admin / admin123</div>
            </button>
            <button
              onClick={() => handleSelectDemo('inventory_user', 'password123')}
              className="bg-dark-950/40 hover:bg-dark-800 border border-dark-800 rounded-xl p-2.5 text-left text-dark-300 hover:text-white transition-colors duration-150 cursor-pointer"
            >
              <div className="font-semibold truncate">Inventory Mgr</div>
              <div className="text-[10px] text-dark-500">inventory_user / pass...</div>
            </button>
            <button
              onClick={() => handleSelectDemo('procurement_user', 'password123')}
              className="bg-dark-950/40 hover:bg-dark-800 border border-dark-800 rounded-xl p-2.5 text-left text-dark-300 hover:text-white transition-colors duration-150 cursor-pointer"
            >
              <div className="font-semibold truncate">Procurement Mgr</div>
              <div className="text-[10px] text-dark-500">procurement_user / pass...</div>
            </button>
            <button
              onClick={() => handleSelectDemo('production_user', 'password123')}
              className="bg-dark-950/40 hover:bg-dark-800 border border-dark-800 rounded-xl p-2.5 text-left text-dark-300 hover:text-white transition-colors duration-150 cursor-pointer"
            >
              <div className="font-semibold truncate">Production Mgr</div>
              <div className="text-[10px] text-dark-500">production_user / pass...</div>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;

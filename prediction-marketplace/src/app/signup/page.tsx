
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ToastProvider';

export default function SignupPage() {
  const router = useRouter();
  const { showToast } = useToast();
  
  const [username, setUsername] = useState('');
  const [method, setMethod] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSendOtp = async () => {
      const identifier = method === 'email' ? email : phoneNumber;
      if (!identifier) {
          showToast(`Please enter your ${method}`, 'error');
          return;
      }

      setIsLoading(true);
      try {
          const res = await fetch('/api/auth/otp', {
              method: 'POST',
              body: JSON.stringify({ identifier })
          });
          const data = await res.json();
          if (res.ok) {
              setIsOtpSent(true);
              showToast(`OTP Sent to ${identifier}: ${data.debugCode}`, 'success'); // Showing OTP for demo purposes
          } else {
              showToast(data.error || 'Failed to send OTP', 'error');
          }
      } catch (e) {
          showToast('Network error', 'error');
      } finally {
          setIsLoading(false);
      }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp) {
        showToast('Please enter the OTP', 'error');
        return;
    }

    setIsLoading(true);
    try {
        const res = await fetch('/api/auth/signup', {
            method: 'POST',
            body: JSON.stringify({ 
                username, 
                email: method === 'email' ? email : undefined,
                phoneNumber: method === 'phone' ? phoneNumber : undefined,
                password,
                otp
            }),
        });
        
        const data = await res.json();

        if (res.ok) {
            showToast('Account created successfully!', 'success');
            router.push('/');
            router.refresh();
        } else {
            showToast(data.error || 'Signup failed', 'error');
        }
    } catch (e) {
        showToast('Signup failed', 'error');
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="bg-[#1a1b1e] p-8 rounded-2xl border border-gray-800 w-full max-w-md shadow-2xl">
        <h1 className="text-2xl font-bold mb-6 text-center text-white">Create Account</h1>
        
        <form onSubmit={handleSignup} className="space-y-4">
          {/* Username */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">Username</label>
            <input 
              type="text" 
              value={username} 
              onChange={e => setUsername(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-blue-500 outline-none transition-colors"
              placeholder="Display Name"
            />
          </div>

          {/* Contact Method Toggle */}
          <div className="flex bg-gray-900 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => { setMethod('email'); setIsOtpSent(false); }}
                className={`flex-1 py-1 text-sm font-medium rounded-md transition-all ${method === 'email' ? 'bg-gray-800 text-white shadow' : 'text-gray-500 hover:text-gray-300'}`}
              >
                  Email
              </button>
              <button
                type="button"
                onClick={() => { setMethod('phone'); setIsOtpSent(false); }}
                 className={`flex-1 py-1 text-sm font-medium rounded-md transition-all ${method === 'phone' ? 'bg-gray-800 text-white shadow' : 'text-gray-500 hover:text-gray-300'}`}
              >
                  Phone
              </button>
          </div>

          {/* Email/Phone Input */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">
                {method === 'email' ? 'Email Address' : 'Phone Number'}
            </label>
            <div className="flex gap-2">
                <input 
                type={method === 'email' ? 'email' : 'tel'} 
                value={method === 'email' ? email : phoneNumber} 
                onChange={e => method === 'email' ? setEmail(e.target.value) : setPhoneNumber(e.target.value)}
                className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-blue-500 outline-none transition-colors disabled:opacity-50"
                placeholder={method === 'email' ? 'you@example.com' : '+1 234 567 8900'}
                disabled={isOtpSent}
                />
                {!isOtpSent && (
                    <button 
                        type="button"
                        onClick={handleSendOtp}
                        disabled={isLoading || !(method === 'email' ? email : phoneNumber)}
                        className="bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 px-3 py-2 rounded-lg text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                        {isLoading ? '...' : 'Send OTP'}
                    </button>
                )}
            </div>
          </div>

          {/* OTP Input */}
          {isOtpSent && (
              <div className="animate-in fade-in slide-in-from-top-2">
                <label className="block text-sm text-gray-400 mb-1">Enter OTP</label>
                <input 
                type="text" 
                value={otp} 
                onChange={e => setOtp(e.target.value)}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-green-500 outline-none transition-colors text-center font-mono tracking-widest text-lg"
                placeholder="000000"
                maxLength={6}
                />
                 <p className="text-xs text-green-500 mt-1">OTP sent! (Check console for demo code)</p>
              </div>
          )}

          {/* Password */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-blue-500 outline-none transition-colors"
              placeholder="••••••••"
            />
          </div>

          <button 
            type="submit" 
            disabled={!isOtpSent || isLoading || !username || !password || !otp}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed text-white font-bold py-2 rounded-lg transition-colors mt-4"
          >
            {isLoading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>
      </div>
    </div>
  );
}

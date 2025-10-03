import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import axios from 'axios';
import { Heart, Sparkles } from 'lucide-react';

const LoginPage = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      toast.error('Please enter both username and password');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/auth/login', { username, password });
      const { token, user_id, birthday_countdown, is_birthday_today } = response.data;
      
      onLogin(token, {
        user_id,
        birthday_countdown,
        is_birthday_today
      });
    } catch (error) {
      console.error('Login error:', error);
      if (error.response?.status === 401) {
        toast.error('Invalid username or password. Try again! 💖');
      } else {
        toast.error('Something went wrong. Please try again! 💖');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      {/* Floating hearts animation */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <Heart
            key={i}
            className="absolute text-pink-300 opacity-20 animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              fontSize: `${Math.random() * 20 + 10}px`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${Math.random() * 3 + 4}s`
            }}
          />
        ))}
      </div>

      <Card className="w-full max-w-md glass-effect border-0 shadow-2xl">
        <CardContent className="p-8 text-center">
          <div className="mb-8">
            <div className="relative mx-auto w-24 h-24 mb-4">
              <div className="absolute inset-0 bg-gradient-to-r from-pink-400 to-purple-400 rounded-full animate-pulse opacity-75"></div>
              <div className="relative z-10 w-full h-full bg-white rounded-full flex items-center justify-center shadow-lg">
                <Sparkles className="w-10 h-10 text-pink-500" />
              </div>
            </div>
            <h1 className="text-4xl font-bold text-primary mb-2 tracking-wide">
              Memory Jar
            </h1>
            <p className="text-lg opacity-80">
              Your magical collection of precious moments ✨
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="text-left">
              <label htmlFor="username" className="block text-sm font-semibold mb-2 text-primary">
                Username 👤
              </label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose your username..."
                className="glass-effect border-primary/30 focus:border-primary text-center text-lg h-12"
                data-testid="login-username-input"
              />
            </div>
            
            <div className="text-left">
              <label htmlFor="password" className="block text-sm font-semibold mb-2 text-primary">
                Password 🔑
              </label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create your password..."
                className="glass-effect border-primary/30 focus:border-primary text-center text-lg h-12"
                data-testid="login-password-input"
              />
              <p className="text-xs opacity-60 mt-2 italic">
                💡 New users: Just enter your desired username and password to create an account!
              </p>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full memory-btn h-12 text-lg"
              data-testid="login-submit-button"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Opening your jar...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Unlock My Memories
                </div>
              )}
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/20">
            <p className="text-sm opacity-70">
              🎁 Every memory is a gift. Every moment is magical.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginPage;
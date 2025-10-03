import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import axios from 'axios';
import { 
  Plus, 
  Images, 
  BookOpen, 
  Palette, 
  Heart, 
  Sparkles, 
  Calendar,
  LogOut
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navigation from '../components/Navigation';
import MemoryJar from '../components/MemoryJar';
import BirthdayCountdown from '../components/BirthdayCountdown';
import ConfettiEffect from '../components/ConfettiEffect';

const Dashboard = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState({
    total_memories: 0,
    birthday_countdown: 0,
    is_birthday_today: false,
    theme: 'pink'
  });
  const [recentMemories, setRecentMemories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    
    // Add event listener for focus to refresh data when switching tabs
    const handleFocus = () => {
      fetchDashboardData();
    };
    
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [dashResponse, memoriesResponse] = await Promise.all([
        axios.get('/user/dashboard'),
        axios.get('/memories')
      ]);
      
      setDashboardData(dashResponse.data);
      setRecentMemories(memoriesResponse.data.slice(0, 3)); // Show only 3 recent memories
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  const quickActions = [
    {
      icon: Plus,
      label: 'Add Memory',
      description: 'Capture a new moment',
      route: '/add-memory',
      color: 'bg-pink-500',
      testId: 'add-memory-btn'
    },
    {
      icon: Images,
      label: 'Photo Gallery',
      description: 'View & edit photos',
      route: '/gallery',
      color: 'bg-purple-500',
      testId: 'gallery-btn'
    },
    {
      icon: BookOpen,
      label: 'Private Journal',
      description: 'Secret thoughts',
      route: '/journal',
      color: 'bg-indigo-500',
      testId: 'journal-btn'
    },
    {
      icon: Palette,
      label: 'Themes',
      description: 'Customize appearance',
      route: '/themes',
      color: 'bg-orange-500',
      testId: 'themes-btn'
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-pink-200 border-t-pink-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg opacity-70">Loading your magical memories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Birthday Confetti */}
      {dashboardData.is_birthday_today && <ConfettiEffect />}
      
      <div className="container mx-auto p-6 max-w-4xl">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-primary mb-2" data-testid="dashboard-title">
              Welcome Back! ✨
            </h1>
            <p className="text-lg opacity-80">
              {dashboardData.is_birthday_today 
                ? "🎉 Happy Birthday! It's your special day! 🎂" 
                : "Your memory jar is waiting for new treasures"}
            </p>
          </div>
          <Button
            onClick={onLogout}
            variant="outline"
            className="glass-effect border-primary/30"
            data-testid="logout-btn"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>

        {/* Birthday Countdown */}
        <BirthdayCountdown 
          daysUntil={dashboardData.birthday_countdown}
          isBirthday={dashboardData.is_birthday_today}
        />

        {/* Memory Jar Display */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          <Card className="memory-card">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2 text-2xl">
                <Heart className="w-6 h-6 text-pink-500" />
                Your Memory Jar
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <MemoryJar memoryCount={dashboardData.total_memories} />
              <div className="mt-6 space-y-2">
                <p className="text-3xl font-bold text-primary" data-testid="memory-count">
                  {dashboardData.total_memories}
                </p>
                <p className="text-sm opacity-70">
                  {dashboardData.total_memories === 1 ? 'Precious Memory' : 'Precious Memories'} Collected
                </p>
                <Badge variant="secondary" className="bg-pink-100 text-pink-700">
                  {dashboardData.total_memories < 10 ? 'Just Getting Started' :
                   dashboardData.total_memories < 50 ? 'Memory Collector' :
                   dashboardData.total_memories < 100 ? 'Memory Keeper' : 'Memory Master'} ✨
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Recent Memories */}
          <Card className="memory-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-500" />
                Recent Treasures
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentMemories.length === 0 ? (
                <div className="text-center py-8 opacity-60">
                  <Heart className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p>No memories yet</p>
                  <p className="text-sm">Start by adding your first precious moment!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentMemories.map((memory, index) => (
                    <div key={memory.id} className="flex items-center gap-3 p-3 rounded-lg bg-white/10">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-pink-200 flex items-center justify-center">
                        {memory.type === 'text' && <span className="text-sm">📝</span>}
                        {memory.type === 'photo' && <span className="text-sm">🖼️</span>}
                        {memory.type === 'voice' && <span className="text-sm">🎤</span>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {memory.type === 'text' ? memory.content :
                           memory.type === 'photo' ? 'Photo Memory' :
                           'Voice Memory'}
                        </p>
                        <p className="text-xs opacity-60">
                          {memory.emoji_tags.join(' ')} • 
                          {new Date(memory.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="memory-card mb-8">
          <CardHeader>
            <CardTitle className="text-center text-2xl">
              What would you like to do? 🎁
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {quickActions.map((action) => {
                const IconComponent = action.icon;
                return (
                  <Button
                    key={action.route}
                    onClick={() => navigate(action.route)}
                    variant="outline"
                    className="h-auto p-6 flex flex-col items-center gap-3 glass-effect border-primary/30 hover:scale-105 transition-transform"
                    data-testid={action.testId}
                  >
                    <div className={`w-12 h-12 rounded-full ${action.color} flex items-center justify-center`}>
                      <IconComponent className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-center">
                      <p className="font-semibold">{action.label}</p>
                      <p className="text-xs opacity-70">{action.description}</p>
                    </div>
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Inspirational Message */}
        <Card className="memory-card text-center">
          <CardContent className="p-6">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Heart className="w-5 h-5 text-pink-500" />
              <Sparkles className="w-5 h-5 text-yellow-500" />
              <Heart className="w-5 h-5 text-pink-500" />
            </div>
            <p className="text-lg font-medium mb-1">
              "Every moment is a gift, every memory is treasure" ✨
            </p>
            <p className="text-sm opacity-70">
              Keep collecting the magic of everyday life!
            </p>
          </CardContent>
        </Card>
      </div>

      <Navigation />
    </div>
  );
};

export default Dashboard;
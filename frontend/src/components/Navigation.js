import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { 
  Home, 
  Plus, 
  Images, 
  BookOpen, 
  Palette
} from 'lucide-react';

const Navigation = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    {
      path: '/',
      icon: Home,
      label: 'Home',
      testId: 'nav-home'
    },
    {
      path: '/add-memory',
      icon: Plus,
      label: 'Add',
      testId: 'nav-add'
    },
    {
      path: '/gallery',
      icon: Images,
      label: 'Gallery',
      testId: 'nav-gallery'
    },
    {
      path: '/journal',
      icon: BookOpen,
      label: 'Journal',
      testId: 'nav-journal'
    },
    {
      path: '/themes',
      icon: Palette,
      label: 'Themes',
      testId: 'nav-themes'
    }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/20 backdrop-blur-lg border-t border-white/30">
      <div className="container mx-auto px-4">
        <div className="flex justify-around py-2">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Button
                key={item.path}
                variant="ghost"
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center gap-1 p-3 rounded-lg transition-all ${
                  isActive 
                    ? 'text-primary bg-white/30 scale-105' 
                    : 'text-primary/70 hover:text-primary hover:bg-white/20'
                }`}
                data-testid={item.testId}
              >
                <IconComponent className={`w-6 h-6 ${isActive ? 'animate-bounce' : ''}`} />
                <span className="text-xs font-medium">{item.label}</span>
              </Button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
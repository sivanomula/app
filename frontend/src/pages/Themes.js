import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import axios from 'axios';
import { 
  Palette, 
  Check, 
  Heart, 
  Star, 
  Sparkles,
  Moon,
  Sun
} from 'lucide-react';
import Navigation from '../components/Navigation';

const Themes = ({ currentTheme, onThemeChange }) => {
  const [loading, setLoading] = useState(false);

  const themes = [
    {
      id: 'pink',
      name: 'Pretty Pink',
      description: 'Soft, cute, and sweet like cotton candy',
      icon: Heart,
      preview: {
        primary: '#ec4899',
        secondary: '#fdf2f8',
        accent: '#be185d'
      },
      gradient: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 50%, #fbcfe8 100%)'
    },
    {
      id: 'galaxy',
      name: 'Starry Galaxy',
      description: 'Dark magic with twinkling stars',
      icon: Star,
      preview: {
        primary: '#6366f1',
        secondary: '#0f0f23',
        accent: '#818cf8'
      },
      gradient: 'linear-gradient(135deg, #0f0f23 0%, #1a1a3a 50%, #2d1b69 100%)'
    },
    {
      id: 'sparkle',
      name: 'Golden Sparkle',
      description: 'Bright and glittery like sunshine',
      icon: Sparkles,
      preview: {
        primary: '#f59e0b',
        secondary: '#fff7ed',
        accent: '#d97706'
      },
      gradient: 'linear-gradient(135deg, #fff7ed 0%, #fed7aa 50%, #fdba74 100%)'
    }
  ];

  const handleThemeChange = async (themeId) => {
    if (themeId === currentTheme) return;
    
    setLoading(true);
    try {
      await axios.put('/user/theme', { theme: themeId });
      onThemeChange(themeId);
      
      // Apply theme immediately to body
      document.body.className = document.body.className.replace(/theme-\w+/g, '') + ` theme-${themeId}`;
      
      // Store theme change event for cross-tab sync
      window.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme: themeId } }));
      
      toast.success(`Switched to ${themes.find(t => t.id === themeId)?.name}! ✨`);
    } catch (error) {
      console.error('Error updating theme:', error);
      toast.error('Failed to update theme. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pb-20">
      <div className="container mx-auto p-6 max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary mb-2 flex items-center justify-center gap-2" data-testid="themes-title">
            <Palette className="w-8 h-8" />
            Choose Your Magic ✨
          </h1>
          <p className="opacity-80">
            Transform your memory jar with beautiful themes!
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {themes.map((theme) => {
            const IconComponent = theme.icon;
            const isActive = currentTheme === theme.id;
            
            return (
              <Card 
                key={theme.id} 
                className={`memory-card transition-all cursor-pointer ${
                  isActive 
                    ? 'ring-4 ring-primary/50 scale-105' 
                    : 'hover:scale-102'
                }`}
                onClick={() => handleThemeChange(theme.id)}
                data-testid={`theme-${theme.id}`}
              >
                <CardHeader className="text-center">
                  <div className="relative mx-auto mb-4">
                    {/* Theme Preview */}
                    <div 
                      className="w-20 h-20 rounded-full border-4 border-white shadow-lg overflow-hidden"
                      style={{ background: theme.gradient }}
                    >
                      <div className="w-full h-full flex items-center justify-center">
                        <IconComponent 
                          className="w-8 h-8" 
                          style={{ color: theme.preview.primary }}
                        />
                      </div>
                    </div>
                    
                    {/* Active Badge */}
                    {isActive && (
                      <div className="absolute -top-2 -right-2 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                        <Check className="w-5 h-5 text-white" />
                      </div>
                    )}
                  </div>
                  
                  <CardTitle className="flex items-center justify-center gap-2">
                    {theme.name}
                    {isActive && (
                      <Badge variant="secondary" className="bg-green-100 text-green-700">
                        Active
                      </Badge>
                    )}
                  </CardTitle>
                </CardHeader>
                
                <CardContent className="text-center">
                  <p className="text-sm opacity-80 mb-4">{theme.description}</p>
                  
                  {/* Color Palette Preview */}
                  <div className="flex justify-center gap-2 mb-4">
                    <div 
                      className="w-6 h-6 rounded-full border-2 border-white"
                      style={{ backgroundColor: theme.preview.primary }}
                    ></div>
                    <div 
                      className="w-6 h-6 rounded-full border-2 border-white"
                      style={{ backgroundColor: theme.preview.secondary }}
                    ></div>
                    <div 
                      className="w-6 h-6 rounded-full border-2 border-white"
                      style={{ backgroundColor: theme.preview.accent }}
                    ></div>
                  </div>
                  
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleThemeChange(theme.id);
                    }}
                    disabled={loading || isActive}
                    className={`w-full transition-all ${
                      isActive 
                        ? 'bg-green-500 hover:bg-green-600' 
                        : 'memory-btn'
                    }`}
                    data-testid={`select-theme-${theme.id}`}
                  >
                    {loading && currentTheme !== theme.id ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Switching...
                      </div>
                    ) : isActive ? (
                      <div className="flex items-center gap-2">
                        <Check className="w-4 h-4" />
                        Currently Active
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <IconComponent className="w-4 h-4" />
                        Select Theme
                      </div>
                    )}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Theme Info */}
        <Card className="memory-card text-center">
          <CardContent className="p-6">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Palette className="w-6 h-6 text-primary" />
              <h3 className="text-xl font-semibold">Personalize Your Experience</h3>
            </div>
            <p className="opacity-80 mb-4">
              Each theme creates a unique atmosphere for your memory jar. 
              Choose the one that matches your mood and personality!
            </p>
            <div className="grid sm:grid-cols-3 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-pink-500" />
                <span>Pretty Pink: Sweet & gentle</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-indigo-500" />
                <span>Galaxy: Mysterious & magical</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-orange-500" />
                <span>Sparkle: Bright & energetic</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Navigation />
    </div>
  );
};

export default Themes;
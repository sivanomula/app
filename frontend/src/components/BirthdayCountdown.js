import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Gift, Cake, Heart } from 'lucide-react';

const BirthdayCountdown = ({ daysUntil, isBirthday }) => {
  if (isBirthday) {
    return (
      <Card className="memory-card mb-8 border-4 border-pink-300 bg-gradient-to-r from-pink-100 to-purple-100">
        <CardContent className="p-8 text-center">
          <div className="animate-bounce mb-4">
            <Cake className="w-16 h-16 mx-auto text-pink-500" />
          </div>
          <h2 className="text-4xl font-bold text-primary mb-2" data-testid="birthday-message">
            🎉 HAPPY BIRTHDAY! 🎉
          </h2>
          <p className="text-xl text-primary/80 mb-4">
            It's your special day! 🎂✨
          </p>
          <div className="flex items-center justify-center gap-2">
            <Gift className="w-6 h-6 text-pink-500 animate-pulse" />
            <Badge variant="secondary" className="bg-pink-200 text-pink-800 text-lg px-4 py-2">
              Birthday Magic Unlocked!
            </Badge>
            <Gift className="w-6 h-6 text-pink-500 animate-pulse" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const getCountdownMessage = (days) => {
    if (days === 0) return "Tomorrow is your birthday! 🎉";
    if (days === 1) return "Your birthday is tomorrow! 🎁";
    if (days <= 7) return `Only ${days} days until your birthday! 🎈`;
    if (days <= 30) return `${days} days until your special day! ✨`;
    if (days <= 100) return `${days} days to go! 📅`;
    return `${days} days until your birthday! 🌸`;
  };

  const getCountdownColor = (days) => {
    if (days <= 1) return 'text-red-500';
    if (days <= 7) return 'text-orange-500';
    if (days <= 30) return 'text-yellow-500';
    return 'text-primary';
  };

  return (
    <Card className="memory-card mb-8">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <Calendar className="w-6 h-6 text-pink-500" />
          Birthday Countdown 🎂
        </CardTitle>
      </CardHeader>
      <CardContent className="text-center">
        <div className="space-y-4">
          <div className={`text-6xl font-bold ${getCountdownColor(daysUntil)}`} data-testid="countdown-days">
            {daysUntil}
          </div>
          <div className="text-lg font-medium text-primary" data-testid="countdown-message">
            {getCountdownMessage(daysUntil)}
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-pink-400 to-purple-500 transition-all duration-1000"
              style={{
                width: `${Math.max(5, 100 - (daysUntil / 365) * 100)}%`
              }}
            ></div>
          </div>
          
          <div className="flex items-center justify-center gap-2">
            <Heart className="w-5 h-5 text-pink-500" />
            <span className="text-sm opacity-70">
              {daysUntil <= 30 ? "Getting close to the magic day!" : "Every day is special until then!"}
            </span>
            <Heart className="w-5 h-5 text-pink-500" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default BirthdayCountdown;
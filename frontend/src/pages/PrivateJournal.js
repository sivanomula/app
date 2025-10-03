import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import axios from 'axios';
import { 
  Lock, 
  Unlock, 
  BookOpen, 
  Plus, 
  Heart,
  Calendar,
  Eye,
  EyeOff
} from 'lucide-react';
import Navigation from '../components/Navigation';

const PrivateJournal = ({ user }) => {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [entries, setEntries] = useState([]);
  const [newEntry, setNewEntry] = useState('');
  const [loading, setLoading] = useState(false);
  const [showNewEntryDialog, setShowNewEntryDialog] = useState(false);

  const handlePinSubmit = async (e) => {
    e.preventDefault();
    if (pin.length !== 4) {
      toast.error('PIN must be 4 digits');
      return;
    }

    setLoading(true);
    try {
      await axios.post('/journal/verify-pin', { pin });
      setIsUnlocked(true);
      toast.success('Welcome to your private sanctuary 🔓✨');
      fetchEntries();
    } catch (error) {
      console.error('PIN verification failed:', error);
      toast.error('Incorrect PIN. Try again! 🔒');
      setPin('');
    } finally {
      setLoading(false);
    }
  };

  const fetchEntries = async () => {
    try {
      const response = await axios.get(`/journal?pin=${pin}`);
      setEntries(response.data);
    } catch (error) {
      console.error('Error fetching journal entries:', error);
      toast.error('Failed to load journal entries');
    }
  };

  const handleAddEntry = async () => {
    if (!newEntry.trim()) {
      toast.error('Please write something in your journal entry');
      return;
    }

    setLoading(true);
    try {
      await axios.post('/journal', {
        content: newEntry,
        pin: pin
      });
      toast.success('Secret saved to your journal 📝✨');
      setNewEntry('');
      setShowNewEntryDialog(false);
      fetchEntries();
      
      // Notify other tabs that data has changed
      window.dispatchEvent(new CustomEvent('dataChanged'));
    } catch (error) {
      console.error('Error saving journal entry:', error);
      toast.error('Failed to save journal entry');
    } finally {
      setLoading(false);
    }
  };

  const handleLock = () => {
    setIsUnlocked(false);
    setPin('');
    setEntries([]);
    toast.success('Journal locked safely 🔒');
  };

  if (!isUnlocked) {
    return (
      <div className="min-h-screen pb-20">
        <div className="container mx-auto p-6 max-w-md">
          <div className="text-center mb-8">
            <div className="relative mx-auto w-24 h-24 mb-6">
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-400 to-purple-400 rounded-full animate-pulse opacity-75"></div>
              <div className="relative z-10 w-full h-full bg-white rounded-full flex items-center justify-center shadow-lg">
                <Lock className="w-10 h-10 text-indigo-600" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-primary mb-2" data-testid="journal-title">
              Private Journal 📝🔒
            </h1>
            <p className="opacity-80">
              Your secret space for deepest thoughts
            </p>
          </div>

          <Card className="memory-card">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <Lock className="w-5 h-5" />
                Enter Your Secret PIN
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePinSubmit} className="space-y-6">
                <div className="relative">
                  <Input
                    type={showPin ? 'text' : 'password'}
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="••••"
                    className="text-center text-2xl tracking-widest glass-effect border-primary/30 focus:border-primary h-14"
                    maxLength={4}
                    data-testid="journal-pin-input"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin(!showPin)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-primary/60 hover:text-primary"
                    data-testid="toggle-pin-visibility"
                  >
                    {showPin ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                
                <div className="text-center text-sm opacity-60">
                  💫 Hint: It's your special day! (month + day)
                </div>

                <Button
                  type="submit"
                  disabled={loading || pin.length !== 4}
                  className="w-full memory-btn h-12"
                  data-testid="unlock-journal-btn"
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Unlocking...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Unlock className="w-5 h-5" />
                      Unlock Journal
                    </div>
                  )}
                </Button>
              </form>

              <div className="mt-6 pt-6 border-t border-white/20 text-center">
                <p className="text-sm opacity-70">
                  🔐 This is your safe space to write anything
                </p>
                <p className="text-xs opacity-50 mt-1">
                  Your secrets are protected and private
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
        <Navigation />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      <div className="container mx-auto p-6 max-w-4xl">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-primary mb-2 flex items-center gap-2" data-testid="unlocked-journal-title">
              <BookOpen className="w-8 h-8" />
              My Private Journal 📝✨
            </h1>
            <p className="opacity-80">Your safe space for thoughts, secrets, and dreams</p>
          </div>
          <Button
            onClick={handleLock}
            variant="outline"
            className="glass-effect border-primary/30"
            data-testid="lock-journal-btn"
          >
            <Lock className="w-4 h-4 mr-2" />
            Lock Journal
          </Button>
        </div>

        {/* Add Entry Button */}
        <Card className="memory-card mb-8">
          <CardContent className="p-6 text-center">
            <Button
              onClick={() => setShowNewEntryDialog(true)}
              className="memory-btn px-8"
              data-testid="add-journal-entry-btn"
            >
              <Plus className="w-5 h-5 mr-2" />
              Write New Entry ✍️✨
            </Button>
          </CardContent>
        </Card>

        {/* Journal Entries */}
        {entries.length === 0 ? (
          <Card className="memory-card text-center py-12">
            <CardContent>
              <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <h3 className="text-xl font-semibold mb-2">Your Journal Awaits</h3>
              <p className="opacity-70 mb-6">
                This is your private sanctuary. Write your deepest thoughts, dreams, or secrets.
                Everything here stays between you and your journal.
              </p>
              <Button 
                onClick={() => setShowNewEntryDialog(true)}
                className="memory-btn"
                data-testid="first-entry-btn"
              >
                <Heart className="w-5 h-5 mr-2" />
                Write Your First Entry
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {entries.map((entry) => (
              <Card key={entry.id} className="memory-card" data-testid={`journal-entry-${entry.id}`}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Heart className="w-5 h-5 text-pink-500" />
                      <span className="text-sm opacity-60">Private Entry</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm opacity-60">
                      <Calendar className="w-4 h-4" />
                      {new Date(entry.created_at).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-pink max-w-none">
                    <p className="whitespace-pre-wrap text-base leading-relaxed">
                      {entry.content}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
            
            <div className="text-center">
              <p className="text-sm opacity-60">
                ✨ {entries.length} precious {entries.length === 1 ? 'entry' : 'entries'} in your journal
              </p>
            </div>
          </div>
        )}
      </div>

      {/* New Entry Dialog */}
      <Dialog open={showNewEntryDialog} onOpenChange={setShowNewEntryDialog}>
        <DialogContent className="max-w-2xl glass-effect border-0">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              New Journal Entry ✍️
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              value={newEntry}
              onChange={(e) => setNewEntry(e.target.value)}
              placeholder="What's in your heart today? Share your deepest thoughts, dreams, fears, or anything that matters to you..."
              className="min-h-[200px] glass-effect border-primary/30 text-base"
              data-testid="new-entry-textarea"
            />
            <div className="text-right text-sm opacity-60">
              {newEntry.length} characters
            </div>
            <div className="flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  setShowNewEntryDialog(false);
                  setNewEntry('');
                }}
                className="glass-effect border-primary/30"
                data-testid="cancel-entry-btn"
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddEntry}
                disabled={loading || !newEntry.trim()}
                className="memory-btn"
                data-testid="save-entry-btn"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Saving...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Heart className="w-5 h-5" />
                    Save to Journal
                  </div>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Navigation />
    </div>
  );
};

export default PrivateJournal;
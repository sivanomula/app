import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import axios from 'axios';
import { 
  Type, 
  Camera, 
  Mic, 
  Upload,
  Play,
  Square,
  Trash2,
  Sparkles,
  Heart
} from 'lucide-react';
import Navigation from '../components/Navigation';

const AddMemory = ({ user }) => {
  const [activeTab, setActiveTab] = useState('text');
  const [textContent, setTextContent] = useState('');
  const [selectedEmojis, setSelectedEmojis] = useState([]);
  const [isPrivate, setIsPrivate] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const mediaRecorder = useRef(null);
  const audioChunks = useRef([]);
  const fileInputRef = useRef(null);

  const emojiOptions = [
    '😊', '😍', '🥰', '😂', '😎', '🤗',
    '🎉', '🎈', '✨', '🌈', '🌸', '🌹',
    '❤️', '💖', '💕', '💜', '💛', '💚',
    '🎵', '🎶', '🇺', '🎆', '🎇', '🌏'
  ];

  const toggleEmoji = (emoji) => {
    setSelectedEmojis(prev => 
      prev.includes(emoji) 
        ? prev.filter(e => e !== emoji)
        : [...prev, emoji]
    );
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        setSelectedFile(file);
      } else {
        toast.error('Please select an image file');
      }
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      audioChunks.current = [];

      mediaRecorder.current.ondataavailable = (event) => {
        audioChunks.current.push(event.data);
      };

      mediaRecorder.current.onstop = () => {
        const blob = new Blob(audioChunks.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.current.start();
      setIsRecording(true);
      toast.success('Recording started! 🎤');
    } catch (error) {
      console.error('Error starting recording:', error);
      toast.error('Could not start recording. Please check microphone permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      setIsRecording(false);
      toast.success('Recording saved! ✨');
    }
  };

  const deleteRecording = () => {
    setAudioBlob(null);
    setAudioUrl(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
  };

  const handleSubmit = async () => {
    if (!textContent.trim() && !selectedFile && !audioBlob) {
      toast.error('Please add some content to your memory!');
      return;
    }

    setLoading(true);
    try {
      if (activeTab === 'text') {
        await axios.post('/memories', {
          type: 'text',
          content: textContent,
          emoji_tags: selectedEmojis,
          is_private: isPrivate
        });
        toast.success('Text memory added! 📝✨');
        setTextContent('');
      } 
      else if (activeTab === 'photo' && selectedFile) {
        const formData = new FormData();
        formData.append('file', selectedFile);
        formData.append('emoji_tags', selectedEmojis.join(','));
        formData.append('is_private', isPrivate.toString());
        
        await axios.post('/memories/upload-photo', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Photo memory saved! 🖼️✨');
        setSelectedFile(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
      else if (activeTab === 'voice' && audioBlob) {
        const formData = new FormData();
        formData.append('file', audioBlob, 'voice-memo.webm');
        formData.append('emoji_tags', selectedEmojis.join(','));
        
        await axios.post('/memories/upload-audio', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Voice memory saved! 🎤✨');
        deleteRecording();
      }
      
      setSelectedEmojis([]);
      setIsPrivate(false);
      
      // Notify other tabs that data has changed
      window.dispatchEvent(new CustomEvent('dataChanged'));
      
    } catch (error) {
      console.error('Error saving memory:', error);
      toast.error('Failed to save memory. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'text', label: 'Text', icon: Type },
    { id: 'photo', label: 'Photo', icon: Camera },
    { id: 'voice', label: 'Voice', icon: Mic }
  ];

  return (
    <div className="min-h-screen pb-20">
      <div className="container mx-auto p-6 max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary mb-2" data-testid="add-memory-title">
            Add a New Memory ✨
          </h1>
          <p className="opacity-80">Capture this precious moment forever</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="flex space-x-2 p-2 glass-effect rounded-full">
            {tabs.map((tab) => {
              const IconComponent = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-3 rounded-full transition-all ${
                    activeTab === tab.id 
                      ? 'bg-white/30 text-primary font-semibold' 
                      : 'text-primary/70 hover:text-primary'
                  }`}
                  data-testid={`tab-${tab.id}`}
                >
                  <IconComponent className="w-5 h-5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <Card className="memory-card mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {activeTab === 'text' && <Type className="w-5 h-5" />}
              {activeTab === 'photo' && <Camera className="w-5 h-5" />}
              {activeTab === 'voice' && <Mic className="w-5 h-5" />}
              {activeTab === 'text' && 'Write Your Thoughts'}
              {activeTab === 'photo' && 'Share a Photo'}
              {activeTab === 'voice' && 'Record Your Voice'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Text Tab */}
            {activeTab === 'text' && (
              <div className="space-y-4">
                <Textarea
                  value={textContent}
                  onChange={(e) => setTextContent(e.target.value)}
                  placeholder="What's on your mind? Share your thoughts, feelings, or what happened today..."
                  className="glass-effect border-primary/30 min-h-[120px] text-base"
                  data-testid="text-memory-input"
                />
                <div className="text-right text-sm opacity-60">
                  {textContent.length}/500 characters
                </div>
              </div>
            )}

            {/* Photo Tab */}
            {activeTab === 'photo' && (
              <div className="space-y-4">
                <div className="border-2 border-dashed border-primary/30 rounded-lg p-8 text-center">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                    data-testid="photo-file-input"
                  />
                  {selectedFile ? (
                    <div className="space-y-4">
                      <img
                        src={URL.createObjectURL(selectedFile)}
                        alt="Selected"
                        className="max-w-full max-h-48 mx-auto rounded-lg shadow-lg"
                      />
                      <p className="text-sm font-medium">{selectedFile.name}</p>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setSelectedFile(null);
                          fileInputRef.current.value = '';
                        }}
                        className="glass-effect"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Remove Photo
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <Upload className="w-12 h-12 mx-auto text-primary/50" />
                      <div>
                        <Button
                          onClick={() => fileInputRef.current?.click()}
                          className="memory-btn"
                          data-testid="select-photo-btn"
                        >
                          <Camera className="w-5 h-5 mr-2" />
                          Select Photo
                        </Button>
                      </div>
                      <p className="text-sm opacity-60">Choose a beautiful moment to preserve</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Voice Tab */}
            {activeTab === 'voice' && (
              <div className="space-y-4">
                <div className="text-center space-y-6">
                  {!audioUrl ? (
                    <div className="space-y-4">
                      <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-r from-pink-400 to-purple-400 flex items-center justify-center">
                        <Mic className={`w-12 h-12 text-white ${isRecording ? 'animate-pulse' : ''}`} />
                      </div>
                      <div>
                        {!isRecording ? (
                          <Button
                            onClick={startRecording}
                            className="memory-btn px-8"
                            data-testid="start-recording-btn"
                          >
                            <Mic className="w-5 h-5 mr-2" />
                            Start Recording
                          </Button>
                        ) : (
                          <Button
                            onClick={stopRecording}
                            variant="destructive"
                            className="px-8"
                            data-testid="stop-recording-btn"
                          >
                            <Square className="w-5 h-5 mr-2" />
                            Stop Recording
                          </Button>
                        )}
                      </div>
                      {isRecording && (
                        <div className="flex items-center justify-center gap-2 text-red-500">
                          <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                          <span className="text-sm font-medium">Recording...</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="glass-effect p-6 rounded-lg">
                        <audio controls className="w-full mb-4" data-testid="audio-player">
                          <source src={audioUrl} type="audio/webm" />
                        </audio>
                        <Button
                          variant="outline"
                          onClick={deleteRecording}
                          className="glass-effect"
                          data-testid="delete-recording-btn"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete & Re-record
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Emoji Tags */}
        <Card className="memory-card mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              Add Emoji Tags
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-6 gap-3 mb-4">
              {emojiOptions.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => toggleEmoji(emoji)}
                  className={`w-12 h-12 text-2xl rounded-lg transition-all hover:scale-110 ${
                    selectedEmojis.includes(emoji)
                      ? 'bg-pink-200 scale-105 shadow-lg'
                      : 'bg-white/20 hover:bg-white/30'
                  }`}
                  data-testid={`emoji-${emoji}`}
                >
                  {emoji}
                </button>
              ))}
            </div>
            {selectedEmojis.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <span className="text-sm font-medium">Selected:</span>
                {selectedEmojis.map((emoji, index) => (
                  <Badge key={index} variant="secondary" className="text-lg p-1">
                    {emoji}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Privacy Setting */}
        {activeTab !== 'voice' && (
          <Card className="memory-card mb-6">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Heart className="w-5 h-5 text-pink-500" />
                  <Label htmlFor="privacy-toggle" className="font-medium">
                    Private Memory
                  </Label>
                </div>
                <Switch
                  id="privacy-toggle"
                  checked={isPrivate}
                  onCheckedChange={setIsPrivate}
                  data-testid="privacy-toggle"
                />
              </div>
              <p className="text-sm opacity-60 mt-2">
                Private memories are only visible in your secret journal
              </p>
            </CardContent>
          </Card>
        )}

        {/* Save Button */}
        <Button
          onClick={handleSubmit}
          disabled={loading || (!textContent.trim() && !selectedFile && !audioBlob)}
          className="w-full memory-btn h-14 text-lg"
          data-testid="save-memory-btn"
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Saving Your Memory...
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5" />
              Save Memory ✨
            </div>
          )}
        </Button>
      </div>

      <Navigation />
    </div>
  );
};

export default AddMemory;
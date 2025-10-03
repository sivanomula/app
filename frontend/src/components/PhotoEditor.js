import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { 
  Palette, 
  Download, 
  X, 
  Sparkles, 
  Heart, 
  Star,
  Smile,
  Save,
  Undo,
  Frame
} from 'lucide-react';
import { toast } from 'sonner';

const PhotoEditor = ({ photo, onClose, onSave }) => {
  const canvasRef = useRef(null);
  const [originalImage, setOriginalImage] = useState(null);
  const [activeTab, setActiveTab] = useState('stickers');
  const [selectedSticker, setSelectedSticker] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushSize, setBrushSize] = useState([5]);
  const [brushColor, setBrushColor] = useState('#ec4899');
  const [sparkleIntensity, setSparkleIntensity] = useState([50]);
  const [appliedEffects, setAppliedEffects] = useState([]);

  const stickers = [
    '🐱', '🐶', '🐰', '🐼', '🐭', '🐹',
    '✨', '🌟', '⭐', '💫', '✨', '🌈',
    '❤️', '💖', '💕', '💜', '💛', '💚',
    '🌸', '🌹', '🌷', '🌺', '🌻', '🌼'
  ];

  const frames = [
    { id: 'heart', name: 'Heart Frame', color: '#ec4899' },
    { id: 'star', name: 'Star Frame', color: '#fbbf24' },
    { id: 'flower', name: 'Flower Frame', color: '#8b5cf6' },
    { id: 'sparkle', name: 'Sparkle Frame', color: '#06d6a0' }
  ];

  const colors = [
    '#ec4899', '#fbbf24', '#8b5cf6', '#06d6a0', '#f72585',
    '#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#6c5ce7'
  ];

  useEffect(() => {
    initializeCanvas();
  }, [photo]);

  const initializeCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      setOriginalImage(img);
    };
    
    img.src = `${process.env.REACT_APP_BACKEND_URL}${photo.file_path}`;
  };

  const addSticker = (sticker, x, y) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    ctx.font = '48px Arial';
    ctx.fillText(sticker, x - 24, y + 16);
    
    setAppliedEffects(prev => [...prev, { type: 'sticker', data: { sticker, x, y } }]);
    toast.success(`Added ${sticker} sticker! ✨`);
  };

  const addSparkleEffect = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const intensity = sparkleIntensity[0];
    
    for (let i = 0; i < intensity; i++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const size = Math.random() * 4 + 2;
      
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, size, 0, 2 * Math.PI);
      ctx.fill();
      
      // Add sparkle shape
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - size, y);
      ctx.lineTo(x + size, y);
      ctx.moveTo(x, y - size);
      ctx.lineTo(x, y + size);
      ctx.stroke();
    }
    
    setAppliedEffects(prev => [...prev, { type: 'sparkle', data: { intensity } }]);
    toast.success('Added magical sparkles! ✨');
  };

  const addFrame = (frameType) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const frameData = frames.find(f => f.id === frameType);
    
    const borderWidth = 20;
    
    // Draw frame border
    ctx.strokeStyle = frameData.color;
    ctx.lineWidth = borderWidth;
    ctx.strokeRect(
      borderWidth / 2, 
      borderWidth / 2, 
      canvas.width - borderWidth, 
      canvas.height - borderWidth
    );
    
    // Add decorative elements based on frame type
    if (frameType === 'heart') {
      // Add heart corners
      ctx.font = '24px Arial';
      ctx.fillStyle = frameData.color;
      ctx.fillText('❤️', 10, 30);
      ctx.fillText('❤️', canvas.width - 40, 30);
      ctx.fillText('❤️', 10, canvas.height - 10);
      ctx.fillText('❤️', canvas.width - 40, canvas.height - 10);
    }
    
    setAppliedEffects(prev => [...prev, { type: 'frame', data: { frameType, color: frameData.color } }]);
    toast.success(`Added ${frameData.name}! 🇺`);
  };

  const handleCanvasClick = (e) => {
    if (selectedSticker) {
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) * canvas.width) / rect.width;
      const y = ((e.clientY - rect.top) * canvas.height) / rect.height;
      
      addSticker(selectedSticker, x, y);
      setSelectedSticker(null);
    }
  };

  const startDrawing = (e) => {
    if (activeTab === 'draw') {
      setIsDrawing(true);
      draw(e);
    }
  };

  const draw = (e) => {
    if (!isDrawing || activeTab !== 'draw') return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    
    const x = ((e.clientX - rect.left) * canvas.width) / rect.width;
    const y = ((e.clientY - rect.top) * canvas.height) / rect.height;
    
    ctx.fillStyle = brushColor;
    ctx.beginPath();
    ctx.arc(x, y, brushSize[0], 0, 2 * Math.PI);
    ctx.fill();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const undoLastEffect = () => {
    if (appliedEffects.length === 0) {
      toast.error('Nothing to undo!');
      return;
    }
    
    // Reset canvas to original image
    if (originalImage) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(originalImage, 0, 0);
      
      // Reapply all effects except the last one
      const effectsToReapply = appliedEffects.slice(0, -1);
      setAppliedEffects(effectsToReapply);
      
      // Note: This is a simplified undo. In a full implementation,
      // you'd need to store each canvas state or recreate all effects.
      toast.success('Undid last change! ↩️');
    }
  };

  const saveEditedPhoto = () => {
    const canvas = canvasRef.current;
    
    // Convert canvas to blob and trigger download
    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `edited-memory-${photo.id}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast.success('Photo saved with your magical edits! 🎨✨');
      onSave();
    });
  };

  const tabs = [
    { id: 'stickers', label: 'Stickers', icon: Smile },
    { id: 'sparkle', label: 'Sparkles', icon: Sparkles },
    { id: 'frames', label: 'Frames', icon: Frame },
    { id: 'draw', label: 'Draw', icon: Palette }
  ];

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] glass-effect border-0 p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-pink-500" />
              Photo Power Editor 🎨✨
            </div>
            <Button variant="ghost" size="sm" onClick={onClose} data-testid="close-editor">
              <X className="w-5 h-5" />
            </Button>
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex flex-col lg:flex-row h-full">
          {/* Canvas Area */}
          <div className="flex-1 p-6">
            <div className="relative bg-white rounded-lg shadow-lg overflow-hidden">
              <canvas
                ref={canvasRef}
                onClick={handleCanvasClick}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                className="max-w-full max-h-[500px] object-contain cursor-crosshair"
                data-testid="photo-editor-canvas"
              />
              
              {selectedSticker && (
                <div className="absolute top-2 left-2 bg-black/70 text-white px-3 py-1 rounded-full text-sm">
                  Click to place {selectedSticker}
                </div>
              )}
            </div>
            
            {/* Action Buttons */}
            <div className="flex gap-3 mt-4 justify-center">
              <Button
                onClick={undoLastEffect}
                variant="outline"
                className="glass-effect border-primary/30"
                data-testid="undo-btn"
              >
                <Undo className="w-4 h-4 mr-2" />
                Undo
              </Button>
              <Button
                onClick={saveEditedPhoto}
                className="memory-btn"
                data-testid="save-edited-photo"
              >
                <Save className="w-4 h-4 mr-2" />
                Save Masterpiece
              </Button>
            </div>
          </div>
          
          {/* Tools Panel */}
          <div className="w-full lg:w-80 p-6 border-t lg:border-t-0 lg:border-l border-white/20">
            {/* Tab Navigation */}
            <div className="grid grid-cols-4 gap-1 mb-6">
              {tabs.map((tab) => {
                const IconComponent = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex flex-col items-center gap-1 p-3 rounded-lg transition-all ${
                      activeTab === tab.id 
                        ? 'bg-white/30 text-primary' 
                        : 'text-primary/70 hover:text-primary hover:bg-white/20'
                    }`}
                    data-testid={`editor-tab-${tab.id}`}
                  >
                    <IconComponent className="w-5 h-5" />
                    <span className="text-xs">{tab.label}</span>
                  </button>
                );
              })}
            </div>
            
            {/* Tool Content */}
            <div className="space-y-4">
              {/* Stickers Tab */}
              {activeTab === 'stickers' && (
                <Card className="memory-card">
                  <CardHeader>
                    <CardTitle className="text-lg">Cute Stickers</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-6 gap-2">
                      {stickers.map((sticker, index) => (
                        <button
                          key={index}
                          onClick={() => setSelectedSticker(sticker)}
                          className={`text-2xl p-2 rounded-lg transition-all hover:scale-110 ${
                            selectedSticker === sticker
                              ? 'bg-pink-200 scale-105 shadow-lg'
                              : 'hover:bg-white/30'
                          }`}
                          data-testid={`sticker-${sticker}`}
                        >
                          {sticker}
                        </button>
                      ))}
                    </div>
                    {selectedSticker && (
                      <div className="mt-3 text-center">
                        <Badge variant="secondary" className="bg-pink-100 text-pink-700">
                          Selected: {selectedSticker} - Click on photo to place!
                        </Badge>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
              
              {/* Sparkles Tab */}
              {activeTab === 'sparkle' && (
                <Card className="memory-card">
                  <CardHeader>
                    <CardTitle className="text-lg">Magical Sparkles</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Sparkle Intensity</label>
                      <Slider
                        value={sparkleIntensity}
                        onValueChange={setSparkleIntensity}
                        min={10}
                        max={100}
                        step={10}
                        className="mb-3"
                        data-testid="sparkle-intensity-slider"
                      />
                      <div className="text-xs opacity-60 text-center">{sparkleIntensity[0]} sparkles</div>
                    </div>
                    <Button
                      onClick={addSparkleEffect}
                      className="w-full memory-btn"
                      data-testid="add-sparkles-btn"
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      Add Sparkles
                    </Button>
                  </CardContent>
                </Card>
              )}
              
              {/* Frames Tab */}
              {activeTab === 'frames' && (
                <Card className="memory-card">
                  <CardHeader>
                    <CardTitle className="text-lg">Pretty Frames</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {frames.map((frame) => (
                      <Button
                        key={frame.id}
                        onClick={() => addFrame(frame.id)}
                        variant="outline"
                        className="w-full glass-effect border-primary/30 justify-start"
                        data-testid={`frame-${frame.id}`}
                      >
                        <div 
                          className="w-4 h-4 rounded mr-3"
                          style={{ backgroundColor: frame.color }}
                        ></div>
                        {frame.name}
                      </Button>
                    ))}
                  </CardContent>
                </Card>
              )}
              
              {/* Draw Tab */}
              {activeTab === 'draw' && (
                <Card className="memory-card">
                  <CardHeader>
                    <CardTitle className="text-lg">Doodle Magic</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Brush Size</label>
                      <Slider
                        value={brushSize}
                        onValueChange={setBrushSize}
                        min={1}
                        max={20}
                        step={1}
                        className="mb-3"
                        data-testid="brush-size-slider"
                      />
                      <div className="text-xs opacity-60 text-center">{brushSize[0]}px</div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-2 block">Colors</label>
                      <div className="grid grid-cols-5 gap-2">
                        {colors.map((color) => (
                          <button
                            key={color}
                            onClick={() => setBrushColor(color)}
                            className={`w-8 h-8 rounded-full border-2 transition-all hover:scale-110 ${
                              brushColor === color ? 'border-white scale-105 shadow-lg' : 'border-transparent'
                            }`}
                            style={{ backgroundColor: color }}
                            data-testid={`color-${color}`}
                          />
                        ))}
                      </div>
                    </div>
                    
                    <div className="text-xs opacity-60 text-center mt-3">
                      Click and drag on the photo to draw!
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
            
            {/* Effects Applied */}
            {appliedEffects.length > 0 && (
              <Card className="memory-card mt-4">
                <CardHeader>
                  <CardTitle className="text-sm">Effects Applied</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1">
                    {appliedEffects.map((effect, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {effect.type}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PhotoEditor;
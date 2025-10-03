import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import axios from 'axios';
import { 
  Images, 
  Edit, 
  Download, 
  Heart, 
  Sparkles,
  Palette,
  Frame
} from 'lucide-react';
import Navigation from '../components/Navigation';
import PhotoEditor from '../components/PhotoEditor';

const Gallery = ({ user }) => {
  const [photos, setPhotos] = useState([]);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [showEditor, setShowEditor] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPhotos();
  }, []);

  const fetchPhotos = async () => {
    try {
      const response = await axios.get('/memories/photos');
      setPhotos(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching photos:', error);
      setLoading(false);
      toast.error('Failed to load photos');
    }
  };

  const handlePhotoClick = (photo) => {
    setSelectedPhoto(photo);
  };

  const handleEditPhoto = (photo) => {
    setSelectedPhoto(photo);
    setShowEditor(true);
  };

  const handleDownload = (photoUrl, filename) => {
    const link = document.createElement('a');
    link.href = photoUrl;
    link.download = filename || 'memory-photo.jpg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Photo downloaded! 📁✨');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pb-20">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-pink-200 border-t-pink-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg opacity-70">Loading your photo memories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      <div className="container mx-auto p-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary mb-2 flex items-center justify-center gap-2" data-testid="gallery-title">
            <Images className="w-8 h-8" />
            Photo Gallery 🖼️✨
          </h1>
          <p className="opacity-80">
            Your beautiful photo memories with magical editing powers!
          </p>
        </div>

        {photos.length === 0 ? (
          <Card className="memory-card text-center py-12">
            <CardContent>
              <Images className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <h3 className="text-xl font-semibold mb-2">No Photos Yet</h3>
              <p className="opacity-70 mb-6">
                Start capturing beautiful moments! Your photos will appear here.
              </p>
              <Button 
                onClick={() => window.location.href = '/add-memory'}
                className="memory-btn"
                data-testid="add-first-photo-btn"
              >
                <Heart className="w-5 h-5 mr-2" />
                Add Your First Photo
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {photos.map((photo) => {
                const photoUrl = `${process.env.REACT_APP_BACKEND_URL}${photo.file_path}`;
                return (
                  <div key={photo.id} className="photo-item group" data-testid={`photo-item-${photo.id}`}>
                    <Card className="memory-card h-full overflow-hidden">
                      <div className="relative aspect-square overflow-hidden">
                        <img
                          src={photoUrl}
                          alt="Memory"
                          className="w-full h-full object-cover transition-transform group-hover:scale-105 cursor-pointer"
                          onClick={() => handlePhotoClick(photo)}
                          onError={(e) => {
                            e.target.src = '/placeholder-image.png';
                          }}
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePhotoClick(photo);
                              }}
                              className="bg-white/90 text-black hover:bg-white"
                              data-testid={`view-photo-${photo.id}`}
                            >
                              <Images className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditPhoto(photo);
                              }}
                              className="bg-white/90 text-black hover:bg-white"
                              data-testid={`edit-photo-${photo.id}`}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                      <CardContent className="p-4">
                        <div className="flex flex-wrap gap-1 mb-2">
                          {photo.emoji_tags.map((emoji, index) => (
                            <span key={index} className="text-lg">{emoji}</span>
                          ))}
                        </div>
                        <p className="text-xs opacity-60">
                          {new Date(photo.created_at).toLocaleDateString()}
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                );
              })}
            </div>

            {/* Photo Count */}
            <div className="text-center mt-8">
              <Badge variant="secondary" className="bg-pink-100 text-pink-700 text-lg px-4 py-2">
                {photos.length} Beautiful {photos.length === 1 ? 'Memory' : 'Memories'} ✨
              </Badge>
            </div>
          </>
        )}
      </div>

      {/* Photo View Dialog */}
      {selectedPhoto && !showEditor && (
        <Dialog open={true} onOpenChange={() => setSelectedPhoto(null)}>
          <DialogContent className="max-w-4xl glass-effect border-0">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-pink-500" />
                Memory Photo
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="relative">
                <img
                  src={`${process.env.REACT_APP_BACKEND_URL}${selectedPhoto.file_path}`}
                  alt="Memory"
                  className="w-full max-h-[60vh] object-contain rounded-lg"
                  data-testid="photo-view-image"
                />
              </div>
              <div className="flex flex-wrap gap-2 justify-center">
                {selectedPhoto.emoji_tags.map((emoji, index) => (
                  <Badge key={index} variant="secondary" className="text-lg">
                    {emoji}
                  </Badge>
                ))}
              </div>
              <div className="flex gap-3 justify-center">
                <Button
                  onClick={() => handleEditPhoto(selectedPhoto)}
                  className="memory-btn"
                  data-testid="edit-in-dialog-btn"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit with Photo Power
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleDownload(
                    `${process.env.REACT_APP_BACKEND_URL}${selectedPhoto.file_path}`,
                    `memory-${selectedPhoto.id}.jpg`
                  )}
                  className="glass-effect border-primary/30"
                  data-testid="download-photo-btn"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </div>
              <div className="text-center text-sm opacity-60">
                Created on {new Date(selectedPhoto.created_at).toLocaleDateString()}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Photo Editor */}
      {showEditor && selectedPhoto && (
        <PhotoEditor
          photo={selectedPhoto}
          onClose={() => {
            setShowEditor(false);
            setSelectedPhoto(null);
          }}
          onSave={() => {
            setShowEditor(false);
            setSelectedPhoto(null);
            toast.success('Photo enhanced with Photo Power! ✨🎨');
          }}
        />
      )}

      <Navigation />
    </div>
  );
};

export default Gallery;
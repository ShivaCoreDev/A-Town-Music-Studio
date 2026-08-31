import React, { useState } from 'react';
import { Playlist, SongResult, ExampleSong } from '../../types';
import { Icons } from '../../constants';

interface AddToPlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  track: SongResult | ExampleSong | null;
  playlists: Playlist[];
  onToggleTrackInPlaylist: (playlistId: string, trackId: string) => void;
  onCreateAndAdd: (name: string, trackId: string) => void;
}

export const AddToPlaylistModal: React.FC<AddToPlaylistModalProps> = ({
  isOpen,
  onClose,
  track,
  playlists,
  onToggleTrackInPlaylist,
  onCreateAndAdd,
}) => {
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  if (!isOpen || !track) return null;

  const trackTitle = 'title' in track && track.title ? track.title : 'Track';

  const handleCreateNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;
    onCreateAndAdd(newPlaylistName.trim(), track.id);
    setNewPlaylistName('');
    setIsCreating(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white rounded-[32px] w-full max-w-md shadow-2xl overflow-hidden border border-gray-100 p-6 space-y-5 animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-900">Zur Playlist hinzufügen</h3>
            <p className="text-xs text-gray-500 truncate max-w-[280px]">„{trackTitle}“</p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-700 rounded-full">
            <Icons.X className="w-4 h-4" />
          </button>
        </div>

        {/* Playlists List */}
        <div className="max-h-60 overflow-y-auto space-y-2 custom-scrollbar">
          {playlists.length === 0 ? (
            <div className="text-center py-6 text-xs text-gray-400">
              Noch keine Playlisten vorhanden.
            </div>
          ) : (
            playlists.map((pl) => {
              const isIncluded = pl.trackIds.includes(track.id);
              return (
                <button
                  key={pl.id}
                  onClick={() => onToggleTrackInPlaylist(pl.id, track.id)}
                  className={`w-full p-3 rounded-2xl flex items-center justify-between border transition-all ${
                    isIncluded 
                      ? 'bg-blue-50 border-blue-200 text-blue-900 font-bold' 
                      : 'bg-gray-50 border-gray-100 hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={pl.coverUrl || 'https://picsum.photos/seed/pl/80/80'}
                      alt={pl.name}
                      className="w-9 h-9 rounded-xl object-cover"
                    />
                    <div className="min-w-0 text-left">
                      <div className="text-xs font-bold truncate">{pl.name}</div>
                      <div className="text-[10px] text-gray-400">{pl.trackIds.length} Tracks</div>
                    </div>
                  </div>

                  <div className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                    isIncluded ? 'bg-blue-600 border-blue-600 text-white' : 'border-gray-300'
                  }`}>
                    {isIncluded && <Icons.Check className="w-3.5 h-3.5" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Create new playlist inside modal */}
        {isCreating ? (
          <form onSubmit={handleCreateNew} className="pt-2 border-t border-gray-100 space-y-3">
            <input
              type="text"
              autoFocus
              placeholder="Name der neuen Playlist..."
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:bg-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="px-3 py-1.5 text-xs text-gray-500 hover:text-gray-800"
              >
                Abbrechen
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold"
              >
                Erstellen & Hinzufügen
              </button>
            </div>
          </form>
        ) : (
          <div className="pt-2 border-t border-gray-100 flex justify-between items-center">
            <button
              onClick={() => setIsCreating(true)}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1.5"
            >
              <Icons.Plus className="w-3.5 h-3.5" />
              <span>Neue Playlist erstellen</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-xl text-xs font-bold text-gray-700"
            >
              Fertig
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

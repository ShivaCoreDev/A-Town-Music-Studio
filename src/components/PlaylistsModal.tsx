import React, { useState } from 'react';
import { Playlist, SongResult, ExampleSong } from '../../types';
import { Icons, EXAMPLE_SONGS } from '../../constants';

interface PlaylistsModalProps {
  isOpen: boolean;
  onClose: () => void;
  playlists: Playlist[];
  onCreatePlaylist: (name: string, description: string) => void;
  onDeletePlaylist: (id: string) => void;
  onPlayPlaylist: (playlist: Playlist) => void;
  onPlayTrack: (track: SongResult | ExampleSong) => void;
  onRemoveTrackFromPlaylist: (playlistId: string, trackId: string) => void;
  userSongs: SongResult[];
}

export const PlaylistsModal: React.FC<PlaylistsModalProps> = ({
  isOpen,
  onClose,
  playlists,
  onCreatePlaylist,
  onDeletePlaylist,
  onPlayPlaylist,
  onPlayTrack,
  onRemoveTrackFromPlaylist,
  userSongs,
}) => {
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(
    playlists.length > 0 ? playlists[0].id : null
  );
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistDesc, setNewPlaylistDesc] = useState('');

  if (!isOpen) return null;

  const currentPlaylist = playlists.find(p => p.id === selectedPlaylistId) || playlists[0] || null;

  // Resolve tracks inside the selected playlist
  const allAvailableTracks: (SongResult | ExampleSong)[] = [...userSongs, ...EXAMPLE_SONGS];
  const playlistTracks = currentPlaylist 
    ? currentPlaylist.trackIds
        .map(id => allAvailableTracks.find(t => t.id === id))
        .filter((t): t is (SongResult | ExampleSong) => Boolean(t))
    : [];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;
    onCreatePlaylist(newPlaylistName.trim(), newPlaylistDesc.trim());
    setNewPlaylistName('');
    setNewPlaylistDesc('');
    setIsCreatingNew(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white rounded-[32px] w-full max-w-4xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden border border-gray-100 animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md">
              <Icons.ListMusic className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 tracking-tight">Meine Playlisten</h2>
              <p className="text-xs text-gray-500">Organisiere deine Songs, Alben & Mixtapes</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsCreatingNew(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-bold shadow-md transition-all active:scale-95"
            >
              <Icons.Plus className="w-4 h-4" />
              <span>Neue Playlist</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
            >
              <Icons.X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body Layout: Left Sidebar for Playlists, Right for Tracks */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          
          {/* Sidebar */}
          <div className="w-full md:w-72 border-r border-gray-100 p-4 space-y-2 overflow-y-auto bg-gray-50/40 custom-scrollbar">
            <div className="text-[11px] font-bold uppercase tracking-widest text-gray-400 px-3 py-1">Playlists ({playlists.length})</div>
            
            {playlists.length === 0 ? (
              <div className="p-6 text-center text-gray-400 text-xs">
                Keine Playlists vorhanden. Erstelle deine erste Playlist!
              </div>
            ) : (
              playlists.map((pl) => {
                const isSelected = pl.id === currentPlaylist?.id;
                return (
                  <button
                    key={pl.id}
                    onClick={() => { setSelectedPlaylistId(pl.id); setIsCreatingNew(false); }}
                    className={`w-full text-left p-3 rounded-2xl flex items-center gap-3 transition-all ${
                      isSelected 
                        ? 'bg-blue-600 text-white shadow-md font-bold' 
                        : 'hover:bg-gray-100 text-gray-700'
                    }`}
                  >
                    <img
                      src={pl.coverUrl || 'https://picsum.photos/seed/playlist/100/100'}
                      alt={pl.name}
                      className="w-11 h-11 rounded-xl object-cover bg-gray-200 shrink-0 shadow-2xs"
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs font-bold truncate">{pl.name}</h4>
                      <p className={`text-[10px] truncate ${isSelected ? 'text-blue-100' : 'text-gray-400'}`}>
                        {pl.trackIds.length} {pl.trackIds.length === 1 ? 'Track' : 'Tracks'}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Main Panel */}
          <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
            {isCreatingNew ? (
              <form onSubmit={handleCreate} className="max-w-lg mx-auto space-y-4 py-6 animate-in fade-in duration-200">
                <h3 className="text-lg font-bold text-gray-900">Neue Playlist anlegen</h3>
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">Titel der Playlist</label>
                  <input
                    type="text"
                    required
                    placeholder="z.B. Cyberpunk Late Night Mix, Studio Hits 2026"
                    value={newPlaylistName}
                    onChange={(e) => setNewPlaylistName(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-medium focus:bg-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">Beschreibung</label>
                  <textarea
                    rows={3}
                    placeholder="Optionale Beschreibung für diese Musiksammlung..."
                    value={newPlaylistDesc}
                    onChange={(e) => setNewPlaylistDesc(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-medium resize-none focus:bg-white"
                  />
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsCreatingNew(false)}
                    className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 rounded-2xl text-xs font-bold text-gray-600 transition-colors"
                  >
                    Abbrechen
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-bold shadow-md transition-all"
                  >
                    Playlist erstellen
                  </button>
                </div>
              </form>
            ) : currentPlaylist ? (
              <div className="space-y-6">
                {/* Playlist Header Banner */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 bg-linear-to-br from-blue-50/60 via-indigo-50/40 to-purple-50/40 rounded-3xl border border-blue-100/60">
                  <div className="flex items-center gap-4">
                    <img
                      src={currentPlaylist.coverUrl || 'https://picsum.photos/seed/playlist/200/200'}
                      alt={currentPlaylist.name}
                      className="w-20 h-20 rounded-2xl object-cover shadow-md"
                    />
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600">Öffentliche Playlist</span>
                      <h3 className="text-xl font-black text-gray-900 tracking-tight">{currentPlaylist.name}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">{currentPlaylist.description || 'Keine Beschreibung hinterlegt'}</p>
                      <p className="text-[11px] font-semibold text-gray-400 mt-1">
                        {playlistTracks.length} Tracks • Erstellt am {new Date(currentPlaylist.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {playlistTracks.length > 0 && (
                      <button
                        onClick={() => onPlayPlaylist(currentPlaylist)}
                        className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-bold shadow-md transition-all active:scale-95"
                      >
                        <Icons.Play className="w-4 h-4 ml-0.5" />
                        <span>Alle abspielen</span>
                      </button>
                    )}
                    <button
                      onClick={() => onDeletePlaylist(currentPlaylist.id)}
                      className="p-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-colors"
                      title="Playlist löschen"
                    >
                      <Icons.Trash className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Tracks List */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-widest text-gray-400 px-2">Songs in dieser Playlist</div>
                  
                  {playlistTracks.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                      <Icons.ListMusic className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                      <p className="text-xs font-bold text-gray-600">Diese Playlist ist noch leer.</p>
                      <p className="text-[11px] text-gray-400 mt-1">Klicke bei einem generierten Song oder Preset auf "+ Playlist" um ihn hinzuzufügen.</p>
                    </div>
                  ) : (
                    playlistTracks.map((track, index) => {
                      const title = 'title' in track && track.title ? track.title : 'Untitled Track';
                      const cover = ('coverImageUrl' in track && track.coverImageUrl)
                        ? track.coverImageUrl
                        : ('coverUrl' in track ? track.coverUrl : 'https://picsum.photos/seed/track/100/100');
                      const artist = 'artist' in track ? track.artist : 'A-Town Studio';
                      const dur = track.duration || '3:00';

                      return (
                        <div
                          key={track.id + index}
                          className="group p-3 bg-white hover:bg-blue-50/40 border border-gray-100 hover:border-blue-100 rounded-2xl flex items-center justify-between gap-3 transition-all"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-6 text-center text-xs font-bold text-gray-400 group-hover:text-blue-600">
                              {index + 1}
                            </span>
                            <img src={cover || ''} alt={title} className="w-10 h-10 rounded-xl object-cover bg-gray-100 shrink-0" />
                            <div className="min-w-0">
                              <h5 className="text-xs font-bold text-gray-900 truncate">{title}</h5>
                              <p className="text-[10px] text-gray-400 truncate">{artist}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="text-[11px] font-mono text-gray-400">{dur}</span>
                            <button
                              onClick={() => onPlayTrack(track)}
                              className="w-8 h-8 rounded-xl bg-gray-100 hover:bg-blue-600 hover:text-white flex items-center justify-center text-gray-700 transition-colors shadow-2xs"
                              title="Play"
                            >
                              <Icons.Play className="w-3.5 h-3.5 ml-0.5" />
                            </button>
                            <button
                              onClick={() => onRemoveTrackFromPlaylist(currentPlaylist.id, track.id)}
                              className="p-1.5 text-gray-300 hover:text-red-500 rounded-lg transition-colors"
                              title="Aus Playlist entfernen"
                            >
                              <Icons.X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-16 text-gray-400">
                Wähle eine Playlist aus oder erstelle eine neue.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

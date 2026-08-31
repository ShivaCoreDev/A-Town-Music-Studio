import React, { useState, useEffect } from 'react';
import { UserProfile, SongResult, Playlist } from '../../types';
import { Icons } from '../../constants';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile?: UserProfile;
  user?: UserProfile;
  onUpdateProfile?: (updated: Partial<UserProfile>) => void;
  onUpdateUser?: (updated: UserProfile | any) => void;
  userSongs?: SongResult[];
  songResults?: SongResult[];
  playlists?: Playlist[];
  onPlaySong?: (song: SongResult) => void;
  onOpenPlaylist?: (playlist: Playlist) => void;
  onOpenPlaylists?: () => void;
}

const AVATAR_OPTIONS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=300&q=80',
];

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  user,
  onUpdateProfile,
  onUpdateUser,
  userSongs = [],
  songResults = [],
  playlists = [],
  onPlaySong,
  onOpenPlaylist,
  onOpenPlaylists,
}) => {
  const activeProfile = profile || user || {
    id: 'user-worob',
    name: 'Michael Worob',
    email: 'Michael.Worob@gmail.com',
    username: 'worob_producer',
    handle: 'worob_producer',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    bio: 'A-Town Musik Studio Producer & Sound Designer. Producing melodic trap, synthwave anthems & deep atmospheric soundscapes.',
    planTier: 'Studio Master (Pro)',
    tier: 'Master Studio',
    creditsRemaining: 999999,
    totalGeneratedTracks: 28,
    totalGeneratedMinutes: 114,
    favoriteGenres: ['German Trap', 'Synthwave', 'EDM', 'Cinematic'],
    joinedDate: 'Januar 2026'
  };

  const effectiveSongs = userSongs.length > 0 ? userSongs : songResults;

  const [activeTab, setActiveTab] = useState<'profile' | 'songs' | 'stats' | 'settings'>('profile');
  const [name, setName] = useState(activeProfile?.name || 'Michael Worob');
  const [handle, setHandle] = useState(activeProfile?.handle || activeProfile?.username || 'worob_producer');
  const [bio, setBio] = useState(activeProfile?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(activeProfile?.avatarUrl || AVATAR_OPTIONS[0]);
  const [isSavedNotice, setIsSavedNotice] = useState(false);

  useEffect(() => {
    if (activeProfile) {
      if (activeProfile.name) setName(activeProfile.name);
      if (activeProfile.handle || activeProfile.username) setHandle(activeProfile.handle || activeProfile.username || 'worob_producer');
      if (activeProfile.bio !== undefined) setBio(activeProfile.bio);
      if (activeProfile.avatarUrl) setAvatarUrl(activeProfile.avatarUrl);
    }
  }, [profile, user]);

  if (!isOpen) return null;

  const handleSave = () => {
    const updatedData = {
      ...activeProfile,
      name,
      handle,
      username: handle,
      bio,
      avatarUrl,
    };
    if (onUpdateProfile) {
      onUpdateProfile(updatedData);
    }
    if (onUpdateUser) {
      onUpdateUser(updatedData);
    }
    setIsSavedNotice(true);
    setTimeout(() => setIsSavedNotice(false), 2000);
  };

  const totalMinutes = Math.round(
    effectiveSongs.reduce((acc, song) => {
      if (song.duration === 'Extended (5m)') return acc + 5;
      if (song.duration === 'Pro (3m)' || song.duration === 'Pro') return acc + 3;
      if (song.duration === 'Standard (2m)') return acc + 2;
      return acc + 0.5;
    }, 0)
  );

  const likedSongs = effectiveSongs.filter(s => s.isLiked);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white rounded-[32px] w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-gray-100 animate-in zoom-in-95 duration-200">
        
        {/* Header with cover banner */}
        <div className="relative h-32 bg-linear-to-r from-blue-600 via-indigo-600 to-purple-600 p-6 flex items-end justify-between">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-black/30 hover:bg-black/50 text-white rounded-full transition-colors backdrop-blur-md"
            title="Schließen"
          >
            <Icons.X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-white/20 backdrop-blur-md text-white rounded-full text-[11px] font-bold uppercase tracking-wider border border-white/30">
              A-Town Musik Studio Creator
            </span>
          </div>
        </div>

        {/* Profile Info Bar */}
        <div className="px-8 pb-4 pt-0 relative flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 -mt-12">
          <div className="flex items-end gap-4">
            <div className="relative group">
              <img 
                src={avatarUrl || activeProfile?.avatarUrl || AVATAR_OPTIONS[0]} 
                alt={name || 'User Profile'} 
                className="w-24 h-24 rounded-3xl object-cover border-4 border-white shadow-xl bg-gray-100"
              />
            </div>
            <div className="mb-1">
              <h2 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                {name || activeProfile?.name || 'Producer'}
                <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-semibold">
                  {activeProfile?.planTier || activeProfile?.tier || 'Studio Master'}
                </span>
              </h2>
              <p className="text-sm font-medium text-gray-400">@{handle || activeProfile?.handle || 'producer'}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-stretch sm:self-auto">
            <div className="px-4 py-2 bg-blue-50 border border-blue-100 rounded-2xl text-center">
              <div className="text-xs font-bold text-blue-600 uppercase tracking-wider">Credits</div>
              <div className="text-lg font-black text-blue-900">∞ Unbegrenzt</div>
            </div>
          </div>
        </div>

        {/* Tabs Bar */}
        <div className="flex px-8 border-b border-gray-100 gap-6 text-sm font-semibold">
          <button 
            onClick={() => setActiveTab('profile')} 
            className={`py-3 border-b-2 transition-all ${activeTab === 'profile' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-400 hover:text-gray-700'}`}
          >
            Profil bearbeiten
          </button>
          <button 
            onClick={() => setActiveTab('songs')} 
            className={`py-3 border-b-2 transition-all flex items-center gap-1.5 ${activeTab === 'songs' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-400 hover:text-gray-700'}`}
          >
            Meine Songs ({effectiveSongs.length})
          </button>
          <button 
            onClick={() => setActiveTab('stats')} 
            className={`py-3 border-b-2 transition-all ${activeTab === 'stats' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-400 hover:text-gray-700'}`}
          >
            Studio Statistik
          </button>
        </div>

        {/* Content Body */}
        <div className="p-8 overflow-y-auto custom-scrollbar flex-1 space-y-6">
          {activeTab === 'profile' && (
            <div className="space-y-6">
              {/* Avatar Selector */}
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-2">Avatar auswählen</label>
                <div className="flex items-center gap-3">
                  {AVATAR_OPTIONS.map((url, idx) => (
                    <button 
                      key={idx} 
                      onClick={() => setAvatarUrl(url)}
                      className={`w-12 h-12 rounded-2xl overflow-hidden border-2 transition-all ${avatarUrl === url ? 'border-blue-600 ring-2 ring-blue-200 scale-105' : 'border-transparent opacity-70 hover:opacity-100'}`}
                    >
                      <img src={url} alt="Avatar" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Name & Handle Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">Künstler / Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-medium focus:bg-white transition-all"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">Studio Handle</label>
                  <input
                    type="text"
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-medium focus:bg-white transition-all"
                  />
                </div>
              </div>

              {/* Bio */}
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">Künstler-Biografie</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  placeholder="Beschreibe deinen Sound und Musikstil..."
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-medium resize-none focus:bg-white transition-all"
                />
              </div>

              {/* Genre Tags */}
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-2">Lieblingsgenres</label>
                <div className="flex flex-wrap gap-2">
                  {['Synthwave', 'German Rap', 'Cinematic', 'Lo-Fi', 'EDM', 'Rock', 'Cyberpunk', 'Acoustic Pop'].map((genre) => (
                    <span key={genre} className="px-3 py-1 bg-blue-50 border border-blue-100 text-blue-700 rounded-full text-xs font-bold">
                      {genre}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                {isSavedNotice && (
                  <span className="text-xs font-bold text-green-600 flex items-center gap-1">
                    <Icons.Check className="w-4 h-4" /> Profil erfolgreich aktualisiert!
                  </span>
                )}
                <button
                  onClick={handleSave}
                  className="ml-auto px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-sm font-bold shadow-md transition-all active:scale-95"
                >
                  Änderungen speichern
                </button>
              </div>
            </div>
          )}

          {activeTab === 'songs' && (
            <div className="space-y-4">
              {effectiveSongs.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <Icons.Music className="w-12 h-12 mx-auto mb-3 opacity-40 text-blue-500" />
                  <p className="text-sm font-semibold">Noch keine Songs generiert.</p>
                  <p className="text-xs text-gray-400 mt-1">Komponiere jetzt deinen ersten Track im Studio!</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {effectiveSongs.map((song) => (
                    <div 
                      key={song.id} 
                      className="p-3 bg-gray-50 hover:bg-blue-50/50 border border-gray-100 rounded-2xl flex items-center justify-between gap-3 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img 
                          src={song.coverImageUrl || 'https://picsum.photos/seed/song/100/100'} 
                          alt="Cover" 
                          className="w-10 h-10 rounded-xl object-cover bg-gray-200" 
                        />
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-gray-900 truncate">{song.title || 'Untitled Track'}</h4>
                          <p className="text-[10px] text-gray-400">{song.duration} • {new Date(song.timestamp).toLocaleDateString()}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {song.isLiked && (
                          <Icons.Heart className="w-3.5 h-3.5 text-red-500" filled />
                        )}
                        <button
                          onClick={() => onPlaySong && onPlaySong(song)}
                          className="p-2 bg-white rounded-xl shadow-2xs hover:bg-blue-600 hover:text-white transition-colors"
                          title="Play"
                        >
                          <Icons.Play className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'stats' && (
            <div className="grid grid-cols-2 gap-4">
              <div className="p-5 bg-blue-50/50 border border-blue-100 rounded-3xl">
                <div className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">Generierte Tracks</div>
                <div className="text-3xl font-black text-blue-900">{effectiveSongs.length}</div>
                <p className="text-[11px] text-gray-500 mt-2">Gesamtzahl aller generierten Kompositionen</p>
              </div>

              <div className="p-5 bg-indigo-50/50 border border-indigo-100 rounded-3xl">
                <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">Komponierte Zeit</div>
                <div className="text-3xl font-black text-indigo-900">{totalMinutes} min</div>
                <p className="text-[11px] text-gray-500 mt-2">Bis zu 5-minütige Studio-Tracks</p>
              </div>

              <div className="p-5 bg-purple-50/50 border border-purple-100 rounded-3xl">
                <div className="text-xs font-bold uppercase tracking-wider text-purple-600 mb-1">Playlisten</div>
                <div className="text-3xl font-black text-purple-900">{playlists.length}</div>
                <p className="text-[11px] text-gray-500 mt-2">Eigene kuratierte Musiksammlungen</p>
              </div>

              <div className="p-5 bg-rose-50/50 border border-rose-100 rounded-3xl">
                <div className="text-xs font-bold uppercase tracking-wider text-rose-600 mb-1">Favoriten</div>
                <div className="text-3xl font-black text-rose-900">{likedSongs.length}</div>
                <p className="text-[11px] text-gray-500 mt-2">Mit Herz markierte Lieblingstracks</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

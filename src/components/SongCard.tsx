/**
 * SongCard Component
 *
 * This component renders a card displaying a song's details, including its cover art,
 * title, artist, duration, and tags. It also features an interactive play button
 * and an info button that reveals the original generation prompt used to create the song.
 *
 * Use Cases:
 * - Displaying example songs in a gallery or list.
 * - Allowing users to preview songs and see the prompts that generated them.
 */
import React, { useState } from 'react';
import { ExampleSong } from '../../types';
import { Icons } from '../../constants';
import { getCardGradientForTrack, detectMoodThemeFromTags } from '../utils/moodThemes';

interface SongCardProps {
  /** The song data to display on the card */
  song: ExampleSong;
  /** Callback function triggered when the play button is clicked */
  onPlay: (song: ExampleSong) => void;
  /** Indicates whether this specific song is currently playing */
  isPlaying: boolean;
  onAddToPlaylist?: (song: ExampleSong) => void;
  onRemix?: (song: ExampleSong) => void;
  onOpenKaraoke?: (song: ExampleSong) => void;
  onShare?: (song: ExampleSong) => void;
  onToggleLike?: (id: string) => void;
  isLiked?: boolean;
}

const SongCard: React.FC<SongCardProps> = ({ 
  song, 
  onPlay, 
  isPlaying, 
  onAddToPlaylist, 
  onRemix,
  onOpenKaraoke,
  onShare,
  onToggleLike,
  isLiked = false 
}) => {
  // State to toggle the visibility of the generation prompt overlay
  const [showPrompt, setShowPrompt] = useState(false);
  const cardGradient = getCardGradientForTrack(song);
  const moodTheme = detectMoodThemeFromTags(song.tags, song.prompt + ' ' + song.title);

  return (
    <div 
      className={`group relative bg-white rounded-3xl overflow-hidden card-shadow transition-all duration-300 transform hover:-translate-y-1 border ${moodTheme.borderClass}`}
      style={{ background: cardGradient }}
    >
      {/* Cover Art and Overlay Controls */}
      <div className="relative aspect-square overflow-hidden">
        <img 
          src={song.coverUrl} 
          alt={song.title} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        
        {/* Play/Pause Button Overlay (appears on hover) */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <button 
            onClick={() => onPlay(song)}
            className="w-16 h-16 bg-white/90 backdrop-blur rounded-full flex items-center justify-center text-black transition-transform transform hover:scale-110 active:scale-95 shadow-xl"
            aria-label={isPlaying ? "Pause song" : "Play song"}
          >
            {isPlaying ? <Icons.Pause className="w-8 h-8" /> : <Icons.Play className="w-8 h-8 ml-1" />}
          </button>
        </div>
        
        {/* Quick action buttons in cover */}
        <div className="absolute top-4 right-4 flex items-center gap-2">
          {onShare && (
            <button
              onClick={() => onShare(song)}
              className="p-2 rounded-full bg-black/40 hover:bg-sky-600 text-white backdrop-blur-md transition-all"
              title="Song auf Social Media teilen & Deep Link"
            >
              <Icons.Share2 className="w-4 h-4" />
            </button>
          )}
          {onOpenKaraoke && (
            <button
              onClick={() => onOpenKaraoke(song)}
              className="p-2 rounded-full bg-black/40 hover:bg-blue-600 text-white backdrop-blur-md transition-all"
              title="Karaoke Lyrics öffnen"
            >
              <Icons.Mic className="w-4 h-4" />
            </button>
          )}
          {onToggleLike && (
            <button
              onClick={() => onToggleLike(song.id)}
              className={`p-2 rounded-full backdrop-blur-md transition-all ${isLiked ? 'bg-red-500 text-white' : 'bg-white/30 text-white hover:bg-white/50'}`}
              title="Like"
            >
              <Icons.Heart className="w-4 h-4" filled={isLiked} />
            </button>
          )}
          <button 
            onClick={() => setShowPrompt(!showPrompt)}
            className={`p-2 rounded-full backdrop-blur-md transition-all ${showPrompt ? 'bg-blue-500 text-white' : 'bg-white/30 text-white hover:bg-white/50'}`}
            aria-label="Show generation prompt"
          >
            <Icons.Info className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Song Metadata Details */}
      <div className="p-5">
        <div className="flex justify-between items-start mb-1">
          <h3 className="text-lg font-semibold tracking-tight truncate pr-4">{song.title}</h3>
          <span className="text-xs font-medium text-gray-400 mt-1">{song.duration}</span>
        </div>
        <p className="text-sm text-gray-500 mb-3">{song.artist}</p>
        
        {/* Genre/Mood Tags and Add to Playlist */}
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-gray-100/80">
          <div className="flex flex-wrap gap-1.5">
            {song.tags.slice(0, 2).map(tag => (
              <span key={tag} className="px-2 py-0.5 bg-gray-100 text-[10px] font-bold uppercase tracking-wider text-gray-500 rounded-full">
                {tag}
              </span>
            ))}
          </div>

          {onAddToPlaylist && (
            <button
              onClick={() => onAddToPlaylist(song)}
              className="text-[10px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 py-1 px-2 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors"
              title="Zur Playlist hinzufügen"
            >
              <Icons.ListMusic className="w-3 h-3" />
              <span>+ Playlist</span>
            </button>
          )}
        </div>
      </div>

      {/* Generation Prompt Overlay */}
      {showPrompt && (
        <div className="absolute inset-0 bg-white/95 backdrop-blur p-6 flex flex-col animate-in fade-in duration-300">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400">Generation Prompt</h4>
            <button onClick={() => setShowPrompt(false)} className="text-gray-400 hover:text-black" aria-label="Close prompt overlay">
              <Icons.X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm leading-relaxed text-gray-700 italic flex-1 overflow-y-auto custom-scrollbar">
            "{song.prompt}"
          </p>
          
          {/* Action Buttons for Prompt */}
          <div className="pt-4 border-t border-gray-100 flex gap-3">
             <button 
               onClick={() => {
                 navigator.clipboard.writeText(song.prompt);
                 setShowPrompt(false);
               }}
               className="flex-1 py-2 rounded-xl text-xs font-semibold bg-gray-100 hover:bg-gray-200 transition-colors"
             >
               Prompt kopieren
             </button>
             {onRemix && (
               <button 
                 onClick={() => {
                   onRemix(song);
                   setShowPrompt(false);
                 }}
                 className="flex-1 py-2 rounded-xl text-xs font-semibold bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
               >
                 Remix Song
               </button>
             )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SongCard;

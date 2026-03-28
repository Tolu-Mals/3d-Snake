import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX } from 'lucide-react';

// Dummy AI generated music tracks
const TRACKS = [
  {
    id: 1,
    title: 'Sunny Stroll',
    artist: 'AI Acoustic',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    color: 'text-white',
    bg: 'bg-[#E5FF00]'
  },
  {
    id: 2,
    title: 'Breezy Day',
    artist: 'Neural Pop',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    color: 'text-white',
    bg: 'bg-[#E5FF00]'
  },
  {
    id: 3,
    title: 'Happy Horizon',
    artist: 'Algo Rhythm',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    color: 'text-white',
    bg: 'bg-[#E5FF00]'
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const track = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Audio play failed:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleTrackEnd = () => {
    handleNext();
  };

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  return (
    <div className="bg-[#222222] rounded-md p-5 flex flex-col gap-4">
      <audio 
        ref={audioRef}
        src={track.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnd}
      />
      
      <div className="flex items-center justify-between">
        <div>
          <div className="text-neutral-400 text-sm mb-1 font-medium">Now Playing</div>
          <div className={`font-semibold text-base ${track.color}`}>
            {track.title}
          </div>
          <div className="text-sm text-neutral-500">{track.artist}</div>
        </div>
        
        <button 
          onClick={toggleMute}
          className="text-neutral-400 hover:text-white transition-colors"
        >
          {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 bg-[#333333] rounded-full overflow-hidden mt-2">
        <div 
          className={`h-full ${track.bg} transition-all duration-100 ease-linear`}
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between mt-2">
        <button 
          onClick={handlePrev}
          className="text-neutral-400 hover:text-white transition-colors"
        >
          <SkipBack size={20} />
        </button>
        
        <button 
          onClick={togglePlay}
          className={`w-10 h-10 flex items-center justify-center rounded-full ${track.bg} text-black hover:scale-105 transition-transform`}
        >
          {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
        </button>
        
        <button 
          onClick={handleNext}
          className="text-neutral-400 hover:text-white transition-colors"
        >
          <SkipForward size={20} />
        </button>
      </div>
    </div>
  );
}


import React from 'react';
import { DownloadIcon, RefreshIcon } from './Icons';

interface VideoResultProps {
  videoUrl: string;
  onReset: () => void;
}

const VideoResult: React.FC<VideoResultProps> = ({ videoUrl, onReset }) => {
  return (
    <div className="flex flex-col items-center justify-center p-4">
      <h2 className="text-2xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Video Anda Siap!</h2>
      <video
        src={videoUrl}
        controls
        autoPlay
        loop
        className="w-full max-w-lg rounded-lg shadow-2xl shadow-cyan-500/20 border-2 border-cyan-500/50"
      />
      <div className="mt-6 flex space-x-4">
        <a
          href={videoUrl}
          download="generated-video.mp4"
          className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold py-2 px-4 rounded-lg shadow-lg flex items-center gap-2 transform hover:scale-105 transition-all duration-300"
        >
          <DownloadIcon className="w-5 h-5" />
          Unduh
        </a>
        <button
          onClick={onReset}
          className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg flex items-center gap-2 transform hover:scale-105 transition-all duration-300"
        >
          <RefreshIcon className="w-5 h-5" />
          Buat Lagi
        </button>
      </div>
    </div>
  );
};

export default VideoResult;

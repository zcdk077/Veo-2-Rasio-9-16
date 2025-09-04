
import React, { useState, useEffect, useCallback } from 'react';
import { generateVideo } from './services/geminiService';
import { AspectRatio, Duration, VideoQuality } from './types';
import { ASPECT_RATIOS, DURATIONS, LOADING_MESSAGES, VIDEO_QUALITIES } from './constants';
import ImageUploader from './components/ImageUploader';
import OptionSelector from './components/OptionSelector';
import LoadingIndicator from './components/LoadingIndicator';
import VideoResult from './components/VideoResult';
import { FilmIcon } from './components/Icons';

interface ImageFile {
  file: File;
  base64: string;
  previewUrl: string;
}

const App: React.FC = () => {
  const [image, setImage] = useState<ImageFile | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');
  const [duration, setDuration] = useState<Duration>(5);
  const [quality, setQuality] = useState<VideoQuality>('720p');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>(LOADING_MESSAGES[0]);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load settings from localStorage on initial render
  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem('generationSettings');
      if (savedSettings) {
        const { prompt, aspectRatio, duration, quality } = JSON.parse(savedSettings);
        if (prompt) setPrompt(prompt);
        if (aspectRatio) setAspectRatio(aspectRatio);
        if (duration) setDuration(duration);
        if (quality) setQuality(quality);
      }
    } catch (error) {
      console.error("Failed to load settings from localStorage:", error);
      // Optional: Clear corrupted data
      localStorage.removeItem('generationSettings');
    }
  }, []); // Empty dependency array ensures this runs only once on mount

  useEffect(() => {
    // FIX: Use ReturnType<typeof setInterval> instead of NodeJS.Timeout for browser compatibility.
    let interval: ReturnType<typeof setInterval>;
    if (isLoading) {
      interval = setInterval(() => {
        setLoadingMessage(prevMessage => {
          const currentIndex = LOADING_MESSAGES.indexOf(prevMessage);
          const nextIndex = (currentIndex + 1) % LOADING_MESSAGES.length;
          return LOADING_MESSAGES[nextIndex];
        });
      }, 3000);
    }
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isLoading]);
  
  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setImage({
        file,
        base64: base64String.split(',')[1],
        previewUrl: URL.createObjectURL(file),
      });
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateClick = useCallback(async () => {
    if (!image || !prompt) {
      setError('Harap unggah gambar dan masukkan prompt.');
      return;
    }

    // Save current settings to localStorage
    try {
        const settingsToSave = { prompt, aspectRatio, duration, quality };
        localStorage.setItem('generationSettings', JSON.stringify(settingsToSave));
    } catch (error) {
        console.error("Failed to save settings to localStorage:", error);
    }

    setIsLoading(true);
    setError(null);
    setGeneratedVideoUrl(null);
    setLoadingMessage(LOADING_MESSAGES[0]);

    try {
      const videoBlob = await generateVideo(
        prompt,
        image.base64,
        image.file.type,
        aspectRatio,
        duration,
        quality
      );
      const videoUrl = URL.createObjectURL(videoBlob);
      setGeneratedVideoUrl(videoUrl);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan yang tidak diketahui.');
    } finally {
      setIsLoading(false);
    }
  }, [image, prompt, aspectRatio, duration, quality]);

  const handleReset = () => {
    setImage(null);
    setPrompt('');
    setAspectRatio('9:16');
    setDuration(5);
    setQuality('720p');
    setGeneratedVideoUrl(null);
    setError(null);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 font-sans">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <div className="flex justify-center items-center gap-4">
             <FilmIcon className="w-12 h-12 text-cyan-400" />
             <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">
              AI Image to Video Generator
            </h1>
          </div>
          <p className="mt-4 text-lg text-gray-400">
            Ubah gambar statis Anda menjadi video dinamis dengan kekuatan AI.
          </p>
        </header>

        <main className="bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-2xl shadow-cyan-500/10 p-6 sm:p-8 border border-gray-700">
          {isLoading ? (
            <LoadingIndicator message={loadingMessage} />
          ) : generatedVideoUrl ? (
            <VideoResult videoUrl={generatedVideoUrl} onReset={handleReset} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="flex flex-col gap-6">
                <ImageUploader onImageUpload={handleImageUpload} imagePreviewUrl={image?.previewUrl} />
                {error && (
                  <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg text-center">
                    {error}
                  </div>
                )}
              </div>
              
              <div className="flex flex-col space-y-6">
                 <div className="flex flex-col">
                    <label htmlFor="prompt" className="mb-2 font-semibold text-gray-300">Prompt Video</label>
                    <textarea
                      id="prompt"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="Contoh: seekor kucing astronot melayang di angkasa"
                      className="w-full h-32 p-3 bg-gray-900 border-2 border-gray-700 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors duration-200 resize-none"
                    />
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <OptionSelector
                      label="Aspek Rasio"
                      value={aspectRatio}
                      onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                      options={ASPECT_RATIOS}
                    />
                    <OptionSelector
                      label="Durasi (detik)"
                      value={duration}
                      onChange={(e) => setDuration(parseInt(e.target.value, 10) as Duration)}
                      options={DURATIONS}
                    />
                    <div className="col-span-2">
                        <OptionSelector
                          label="Kualitas Video"
                          value={quality}
                          onChange={(e) => setQuality(e.target.value as VideoQuality)}
                          options={VIDEO_QUALITIES}
                        />
                    </div>
                </div>

                <button
                  onClick={handleGenerateClick}
                  disabled={!image || !prompt}
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold py-3 px-4 rounded-lg shadow-lg shadow-cyan-500/30 transform hover:scale-105 transition-all duration-300 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none flex items-center justify-center gap-2"
                >
                  <FilmIcon className="w-5 h-5"/>
                  Buat Video
                </button>
              </div>
            </div>
          )}
        </main>
        <footer className="text-center mt-8 text-gray-500 text-sm">
          <p>Didukung oleh Gemini API</p>
        </footer>
      </div>
    </div>
  );
};

export default App;

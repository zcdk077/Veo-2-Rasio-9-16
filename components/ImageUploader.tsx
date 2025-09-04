
import React, { useRef } from 'react';
import { UploadIcon } from './Icons';

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
  imagePreviewUrl?: string;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, imagePreviewUrl }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onImageUpload(event.target.files[0]);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      onImageUpload(event.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  return (
    <div className="flex flex-col w-full">
        <label className="mb-2 font-semibold text-gray-300">Gambar Referensi</label>
        <div
            onClick={handleClick}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            className={`relative w-full aspect-video border-2 border-dashed border-gray-600 rounded-lg flex flex-col justify-center items-center text-center p-4 cursor-pointer hover:border-cyan-500 hover:bg-gray-800 transition-colors duration-300 ${imagePreviewUrl ? 'border-solid' : ''}`}
        >
            <input
                type="file"
                ref={inputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
            />
            {imagePreviewUrl ? (
                <img src={imagePreviewUrl} alt="Preview" className="absolute inset-0 w-full h-full object-contain rounded-lg" />
            ) : (
                <div className="flex flex-col items-center text-gray-400">
                <UploadIcon className="w-12 h-12 mb-2" />
                <p className="font-semibold">Klik untuk mengunggah atau seret dan lepas</p>
                <p className="text-sm">PNG, JPG, WEBP</p>
                </div>
            )}
        </div>
    </div>
  );
};

export default ImageUploader;

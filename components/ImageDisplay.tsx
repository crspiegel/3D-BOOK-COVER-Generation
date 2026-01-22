
import React from 'react';
import Spinner from './Spinner';

interface ImageDisplayProps {
  title: string;
  imageUrl: string | null;
  isLoading?: boolean;
}

const ImageDisplay: React.FC<ImageDisplayProps> = ({ title, imageUrl, isLoading = false }) => {
  return (
    <div className="flex flex-col items-center">
      <h2 className="text-xl font-semibold text-gray-700 mb-4">{title}</h2>
      <div className="w-full aspect-w-3 aspect-h-4 bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 flex items-center justify-center">
        {isLoading ? (
          <div className="flex flex-col items-center text-gray-500">
            <Spinner />
            <span className="mt-2 text-sm">Generating...</span>
          </div>
        ) : imageUrl ? (
          <img src={imageUrl} alt={title} className="object-contain w-full h-full" />
        ) : (
          <div className="text-gray-400 p-4 text-center">Image will appear here</div>
        )}
      </div>
    </div>
  );
};

export default ImageDisplay;

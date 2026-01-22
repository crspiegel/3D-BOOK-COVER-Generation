
import React, { useState, useCallback } from 'react';
import { transformTo3DBook } from './services/geminiService';
import { fileToBase64 } from './utils/fileUtils';
import ImageUploader from './components/ImageUploader';
import ImageDisplay from './components/ImageDisplay';
import Spinner from './components/Spinner';
import { BookIcon } from './components/icons/BookIcon';

type OriginalImage = {
  base64: string;
  mimeType: string;
};

type ThicknessOption = 'subtle-shadow' | 'none' | 'thin' | 'standard';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<OriginalImage | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [thickness, setThickness] = useState<ThicknessOption>('subtle-shadow');

  const handleImageUpload = useCallback(async (file: File) => {
    setError(null);
    setGeneratedImage(null);
    try {
      const { base64, mimeType } = await fileToBase64(file);
      setOriginalImage({ base64, mimeType });
    } catch (err) {
      setError('Failed to read the image file. Please try another one.');
      setOriginalImage(null);
    }
  }, []);

  const handleTransform = async () => {
    if (!originalImage) {
      setError('Please upload an image first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const transformedImageBase64 = await transformTo3DBook(originalImage.base64, originalImage.mimeType, thickness);
      setGeneratedImage(`data:image/png;base64,${transformedImageBase64}`);
    } catch (err) {
      console.error(err);
      setError('Failed to transform the image. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-8">
          <div className="inline-flex items-center justify-center bg-indigo-100 text-indigo-600 rounded-full p-3 mb-4">
            <BookIcon className="w-10 h-10" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight">3D Book Cover Generator</h1>
          <p className="mt-3 text-lg text-gray-600 max-w-2xl mx-auto">Upload a 2D book cover and watch it magically transform into a stunning 3D version.</p>
        </header>

        <main>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* --- Left Column: Uploader and Controls --- */}
            <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8 w-full border border-gray-200">
              <ImageUploader onImageUpload={handleImageUpload} />

              <div className="mt-6">
                <label className="text-base font-medium text-gray-900">두께감 선택</label>
                <fieldset className="mt-2">
                  <legend className="sr-only">Thickness selection</legend>
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <input
                        id="thickness-subtle"
                        name="thickness-option"
                        type="radio"
                        value="subtle-shadow"
                        checked={thickness === 'subtle-shadow'}
                        onChange={(e) => setThickness(e.target.value as ThicknessOption)}
                        className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                      />
                      <label htmlFor="thickness-subtle" className="ml-3 block text-sm font-medium text-gray-700">
                        두께감 없이 이미지 반사
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input
                        id="thickness-none"
                        name="thickness-option"
                        type="radio"
                        value="none"
                        checked={thickness === 'none'}
                        onChange={(e) => setThickness(e.target.value as ThicknessOption)}
                        className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                      />
                      <label htmlFor="thickness-none" className="ml-3 block text-sm font-medium text-gray-700">
                        두께감 없이 그림자만 추가
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input
                        id="thickness-thin"
                        name="thickness-option"
                        type="radio"
                        value="thin"
                        checked={thickness === 'thin'}
                        onChange={(e) => setThickness(e.target.value as ThicknessOption)}
                        className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                      />
                      <label htmlFor="thickness-thin" className="ml-3 block text-sm font-medium text-gray-700">
                        얇은 학생용 교재의 두께감 + 그림자
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input
                        id="thickness-standard"
                        name="thickness-option"
                        type="radio"
                        value="standard"
                        checked={thickness === 'standard'}
                        onChange={(e) => setThickness(e.target.value as ThicknessOption)}
                        className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                      />
                      <label htmlFor="thickness-standard" className="ml-3 block text-sm font-medium text-gray-700">
                        소설책 같은 두께감 + 그림자
                      </label>
                    </div>
                  </div>
                </fieldset>
              </div>

              <button
                onClick={handleTransform}
                disabled={!originalImage || isLoading}
                className="mt-6 w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 disabled:cursor-not-allowed transition-colors duration-200"
              >
                {isLoading ? (
                  <>
                    <Spinner />
                    Transforming...
                  </>
                ) : (
                  'Generate 3D Cover'
                )}
              </button>
              {error && <p className="mt-4 text-center text-red-500">{error}</p>}
            </div>

            {/* --- Right Column: Generated Image --- */}
            {(originalImage || generatedImage || isLoading) && (
              <div className="flex flex-col items-center space-y-4">
                  <ImageDisplay title="3D Generated Image" imageUrl={generatedImage} isLoading={isLoading} />
                  {generatedImage && !isLoading && (
                    <a
                      href={generatedImage}
                      download="3d-book-cover.png"
                      className="inline-flex items-center justify-center px-6 py-3 w-full max-w-xs border border-transparent text-base font-medium rounded-lg shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-200"
                      aria-label="Download the generated 3D book cover"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      Download 3D Cover
                    </a>
                  )}
              </div>
            )}
          </div>
        </main>
        <footer className="text-center mt-12 text-gray-500 text-sm">
            <p>Powered by Gemini API. Designed with a passion for beautiful books.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;

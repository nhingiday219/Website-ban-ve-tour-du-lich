import { useEffect, useRef, useState } from 'react';

const VerticalCarousel = () => {
  const carouselRef = useRef(null);
  const containerRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const images = [
    '/api/images/static/anhphu1.png',
    '/api/images/static/anhphu2.png',
    '/api/images/static/anhphu3.png',
    '/api/images/static/anhphu4.png',
    '/api/images/static/anhphu5.png',
    '/api/images/static/anhphu6.png',
    '/api/images/static/anhphu7.png',
  ];

  
  const totalSlides = images.length;


  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % totalSlides);
    }, 3000); 

    return () => clearInterval(interval);
  }, [totalSlides]);

  
  const goToPrevious = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + totalSlides) % totalSlides);
  };

  const goToNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % totalSlides);
  };

  return (
    <div className="w-full py-4 bg-gray-50">
      <div 
        ref={containerRef}
        className="w-full max-w-7xl mx-auto px-4 overflow-hidden relative"
      >
        {/* Navigation Arrows */}
        <button
          onClick={goToPrevious}
          className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100 transition-all duration-200 flex items-center justify-center"
          style={{ width: '40px', height: '40px' }}
          aria-label="Previous"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 text-gray-800"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <button
          onClick={goToNext}
          className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100 transition-all duration-200 flex items-center justify-center"
          style={{ width: '40px', height: '40px' }}
          aria-label="Next"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 text-gray-800"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {/* Carousel Container with Frame */}
        <div 
          className="bg-gray-50 rounded-lg shadow-lg overflow-hidden p-3"
          style={{ 
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
          }}
        >
          <div
            ref={carouselRef}
            className="flex flex-row transition-transform duration-500 ease-in-out"
            style={{
              transform: `translateX(-${currentIndex * (100 / 4)}%)`,
              willChange: 'transform',
              height: '500px',
            }}
          >
            {/* Duplicate images for seamless loop */}
            {[...images, ...images].map((image, index) => (
              <div
                key={index}
                className="flex-shrink-0 h-full flex items-center justify-center"
                style={{ width: `${100 / 4}%`, padding: '0 8px' }}
              >
                <div className="w-full h-full rounded-lg overflow-hidden shadow-md">
                  <img
                    src={image}
                    alt={`Quảng cáo ${(index % images.length) + 1}`}
                    className="w-full h-full object-cover rounded-lg"
                    style={{ display: 'block' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Dots */}
        <div className="flex justify-center items-center gap-2 mt-4">
          {images.map((_, index) => (
            <div
              key={index}
              className={`rounded-full transition-all duration-300 ${
                index === currentIndex 
                  ? 'w-3 h-3 bg-gray-800' 
                  : 'w-2 h-2 bg-gray-300'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default VerticalCarousel;


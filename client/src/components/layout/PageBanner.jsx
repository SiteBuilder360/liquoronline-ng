import React from 'react';
import { Link } from 'react-router-dom';
import bannerImg from '../../assets/images/banner1.jpg'; // Reusing existing banner image

const PageBanner = ({ title, breadcrumb = [] }) => {
  return (
    <div 
      className="w-full h-60 bg-cover bg-center flex items-center justify-center relative"
      style={{ backgroundImage: `url(${bannerImg})` }}
    >
      <div className="absolute inset-0 bg-black bg-opacity-50"></div>
      <div className="relative z-10 text-center px-4">
        <h1 className="text-4xl md:text-5xl font-serif text-white mb-4">{title}</h1>
        {breadcrumb && breadcrumb.length > 0 && (
          <div className="flex justify-center">
            <nav className="flex" aria-label="Breadcrumb">
              <ol className="inline-flex items-center space-x-1 md:space-x-3">
                {breadcrumb.map((item, index) => (
                  <li key={index} className={`inline-flex items-center ${index > 0 ? 'ml-2' : ''}`}>
                    {index > 0 && (
                      <span className="text-gray-300 mx-2">/</span>
                    )}
                    {item.link ? (
                      <Link to={item.link} className="text-white hover:text-[#c0a483] text-sm md:text-base">
                        {item.label}
                      </Link>
                    ) : (
                      <span className="text-[#c0a483] text-sm md:text-base">
                        {item.label}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        )}
      </div>
    </div>
  );
};

export default PageBanner; 
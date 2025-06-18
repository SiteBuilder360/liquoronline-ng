import { useState, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import axios from 'axios';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import OptimizedImage from '../common/OptimizedImage';

const BrandShowcase = () => {
  const [carouselBrands, setCarouselBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch carousel brands on component mount
  useEffect(() => {
    const fetchCarouselBrands = async () => {
      try {
        setLoading(true);
        
        const response = await axios.get('/api/carousel-brands/active');
        
        if (response.status === 200) {
          const data = response.data;
          
          // Sort by order field
          const sortedBrands = data.sort((a, b) => a.order - b.order);
          
          // Check if we have data
          if (sortedBrands && sortedBrands.length > 0) {
            setCarouselBrands(sortedBrands);
          } else {
            console.log('No carousel brands found, using fallback');
            setCarouselBrands([]);
          }
        } else {
          console.error('Failed to fetch carousel brands');
          setCarouselBrands([]);
        }
      } catch (error) {
        console.error('Error fetching carousel brands:', error);
        setCarouselBrands([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCarouselBrands();
  }, []);

  // If no carousel brands are found, use hardcoded fallback brands
  const brandsToDisplay = carouselBrands.length > 0 ? carouselBrands : [
    { id: 'fallback-1', name: 'Kraken', image: 'https://us-east1.s3.hosting360.ca/liquoronline-ng-staging/brand-1746566263464-kracken250x92u.jpg' },
    { id: 'fallback-2', name: 'Crown Royal', image: 'https://us-east1.s3.hosting360.ca/liquoronline-ng-staging/brand-1746566012731-crownroyal250x92u.jpg' },
    { id: 'fallback-3', name: 'Bushmills', image: 'https://us-east1.s3.hosting360.ca/liquoronline-ng-staging/brand-1746566064296-bushmills250x92u.jpg' },
    { id: 'fallback-4', name: 'Glenfiddich', image: 'https://us-east1.s3.hosting360.ca/liquoronline-ng-staging/brand-1746566120661-glenfiddich250x92u.jpg' },
    { id: 'fallback-5', name: 'Budweiser', image: 'https://us-east1.s3.hosting360.ca/liquoronline-ng-staging/brand-1746566207421-bud250x92u.jpg' },
    { id: 'fallback-6', name: 'Stella Artois', image: 'https://us-east1.s3.hosting360.ca/liquoronline-ng-staging/brand-1746560982379-stella250x92u.jpg' },
    { id: 'fallback-7', name: 'Jack Daniels', image: 'https://us-east1.s3.hosting360.ca/liquoronline-ng-staging/brand-1746566324361-jackdaniels250x92u.jpg' },
    { id: 'fallback-8', name: 'Macallan', image: 'https://us-east1.s3.hosting360.ca/liquoronline-ng-staging/brand-1746566358851-macallun250x92u.jpg' },
    { id: 'fallback-9', name: 'Corona', image: 'https://us-east1.s3.hosting360.ca/liquoronline-ng-staging/brand-1746566388441-corona250x92u.jpg' },
    { id: 'fallback-10', name: 'Bacardi', image: 'https://us-east1.s3.hosting360.ca/liquoronline-ng-staging/brand-1746566417837-Bacardi250x92u.jpg' },
    { id: 'fallback-11', name: 'Hennessy', image: 'https://us-east1.s3.hosting360.ca/liquoronline-ng-staging/brand-1746566456801-heineken250x92u.jpg' }
  ];

  return (
    <div className="relative w-[90%] sm:w-[85%] md:w-[80%] mx-auto brands-showcase">
      {loading ? (
        <div className="flex justify-center items-center h-20">
          <p className="text-gray-500">Loading brands...</p>
        </div>
      ) : (
        <Swiper
          modules={[Autoplay, Navigation, Pagination]}
          spaceBetween={30}
          slidesPerView={5}
          navigation={{
            prevEl: '.brands-button-prev',
            nextEl: '.brands-button-next',
          }}
          pagination={{
            clickable: true,
          }}
          autoplay={{
            delay: 3000,
            disableOnInteraction: false,
          }}
          loop={true}
          className="brands-swiper mb-10"
          breakpoints={{
            320: {
              slidesPerView: 2,
              spaceBetween: 20,
            },
            640: {
              slidesPerView: 3,
              spaceBetween: 20,
            },
            768: {
              slidesPerView: 4,
              spaceBetween: 30,
            },
            1024: {
              slidesPerView: 5,
              spaceBetween: 30,
            },
          }}
        >
          {brandsToDisplay.map((brand, index) => (
            <SwiperSlide key={brand._id || brand.id || `brand-${index}`}>
              <div className="flex items-center justify-center h-20">
                <OptimizedImage
                  src={brand.image}
                  alt={`Image of ${brand.name} brand logo`}
                  className="h-16 sm:h-20 md:h-24 object-contain mx-auto"
                  effect="blur"
                  width={150}
                  height={96}
                  loading="lazy"
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      )}

      {/* Custom Navigation Buttons */}
      <div className="brands-button-prev absolute -left-3 sm:-left-6 md:-left-10 top-1/2 transform -translate-y-1/2 z-10 w-8 h-8 md:w-10 md:h-10 bg-[#c0a483] hover:bg-black rounded-full flex items-center justify-center text-white cursor-pointer transition-colors duration-300">
        <FaChevronLeft className="text-xs md:text-base" />
      </div>
      <div className="brands-button-next absolute -right-3 sm:-right-6 md:-right-10 top-1/2 transform -translate-y-1/2 z-10 w-8 h-8 md:w-10 md:h-10 bg-[#c0a483] hover:bg-black rounded-full flex items-center justify-center text-white cursor-pointer transition-colors duration-300">
        <FaChevronRight className="text-xs md:text-base" />
      </div>

      <style jsx="true">{`
        .brands-button-prev::after,
        .brands-button-next::after {
          display: none;
        }
        
        .brands-showcase .swiper-pagination {
          position: relative;
          bottom: 0;
          margin-top: 20px;
        }
        
        .brands-showcase .swiper-pagination-bullet {
          width: 10px;
          height: 10px;
          background: #e0e0e0;
          opacity: 1;
          margin: 0 6px;
        }
        
        .brands-showcase .swiper-pagination-bullet-active {
          background: #000;
        }
      `}</style>
    </div>
  );
};

export default BrandShowcase;

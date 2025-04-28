import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

// Import brand images for fallback
import krakenLogo from '../../assets/images/kracken250x92u.jpg';
import crownRoyalLogo from '../../assets/images/crownroyal250x92u.jpg';
import bushmillsLogo from '../../assets/images/bushmills250x92u.jpg';
import glenfiddichLogo from '../../assets/images/glenfiddich250x92u.jpg';
import budweiserLogo from '../../assets/images/bud250x92u.jpg';
import stellaLogo from '../../assets/images/stella250x92u.jpg';
import jackDanielsLogo from '../../assets/images/jackdaniels250x92u.jpg';
import macallanLogo from '../../assets/images/macallun250x92u.jpg';
import coronaLogo from '../../assets/images/corona250x92u.jpg';
import bacardiLogo from '../../assets/images/Bacardi250x92u.jpg';
import hennesyLogo from '../../assets/images/heineken250x92u.jpg';

const BrandShowcase = ({ brands = [] }) => {
  // If no brands are provided, use hardcoded fallback brands
  const brandsToDisplay = brands && brands.length > 0 ? brands : [
    { id: 'fallback-1', name: 'Kraken', image: krakenLogo },
    { id: 'fallback-2', name: 'Crown Royal', image: crownRoyalLogo },
    { id: 'fallback-3', name: 'Bushmills', image: bushmillsLogo },
    { id: 'fallback-4', name: 'Glenfiddich', image: glenfiddichLogo },
    { id: 'fallback-5', name: 'Budweiser', image: budweiserLogo },
    { id: 'fallback-6', name: 'Stella Artois', image: stellaLogo },
    { id: 'fallback-7', name: 'Jack Daniels', image: jackDanielsLogo },
    { id: 'fallback-8', name: 'Macallan', image: macallanLogo },
    { id: 'fallback-9', name: 'Corona', image: coronaLogo },
    { id: 'fallback-10', name: 'Bacardi', image: bacardiLogo },
    { id: 'fallback-11', name: 'Hennessy', image: hennesyLogo }
  ];

  return (
    <div className="relative w-[90%] sm:w-[85%] md:w-[80%] mx-auto">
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
          el: '.brands-pagination',
        }}
        autoplay={{
          delay: 3000,
          disableOnInteraction: false,
        }}
        loop={true}
        className="brands-swiper"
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
        {brandsToDisplay.map((brand) => (
          <SwiperSlide key={brand._id || brand.id}>
            <div className="flex items-center justify-center h-20">
              <img
                src={brand.image}
                alt={brand.name}
                className="max-h-16 object-contain"
              />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Custom Navigation Buttons */}
      <div className="brands-button-prev absolute -left-3 sm:-left-6 md:-left-10 top-1/2 transform -translate-y-1/2 z-10 w-8 h-8 md:w-10 md:h-10 bg-[#c0a483] hover:bg-black rounded-full flex items-center justify-center text-white cursor-pointer transition-colors duration-300">
        <FaChevronLeft className="text-xs md:text-base" />
      </div>
      <div className="brands-button-next absolute -right-3 sm:-right-6 md:-right-10 top-1/2 transform -translate-y-1/2 z-10 w-8 h-8 md:w-10 md:h-10 bg-[#c0a483] hover:bg-black rounded-full flex items-center justify-center text-white cursor-pointer transition-colors duration-300">
        <FaChevronRight className="text-xs md:text-base" />
      </div>

      {/* Pagination Dots */}
      <div className="brands-pagination flex justify-center gap-1 mt-8"></div>

      <style jsx="true">{`
        .brands-button-prev::after,
        .brands-button-next::after {
          display: none;
        }
        
        .brands-pagination .swiper-pagination-bullet {
          width: 8px;
          height: 8px;
          background: #e0e0e0;
          opacity: 1;
        }
        
        .brands-pagination .swiper-pagination-bullet-active {
          background: #000;
        }
      `}</style>
    </div>
  );
};

export default BrandShowcase;

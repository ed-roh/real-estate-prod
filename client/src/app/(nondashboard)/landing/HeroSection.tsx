"use client";
import Image from "next/image";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { setFilters } from "@/state";
import { Bath, Bed, Heart, House, Star, Search } from "lucide-react";
import Link from "next/link";


// Enhanced Hero Section Component
const HeroSection = () => {
  const dispatch = useDispatch();
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const router = useRouter();

  const handleLocationSearch = async () => {
    try {
      const trimmedQuery = searchQuery.trim();
      if (!trimmedQuery) return;

      setIsSearching(true);
      
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
          trimmedQuery
        )}.json?access_token=${
          process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN
        }&fuzzyMatch=true`
      );
      
      const data = await response.json();
      
      if (data.features && data.features.length > 0) {
        const [lng, lat] = data.features[0].center;
        dispatch(
          setFilters({
            location: trimmedQuery,
            coordinates: [lat, lng],
          })
        );
        const params = new URLSearchParams({
          location: trimmedQuery,
          lat: lat.toString(),
          lng: lng.toString(),
        });
        router.push(`/search?${params.toString()}`);
      }
    } catch (error) {
      console.error("Error searching location:", error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleLocationSearch();
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image with improved accessibility */}
      <div className="absolute inset-0">
        <Image
          src="/landing-splash.jpg"
          alt="Modern apartment building exterior with lush landscaping - Rentiful rental properties"
          fill
          className="object-cover object-center"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/50 to-black/60" />
      </div>

      {/* Main Content */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
      >
        <div className="space-y-6 sm:space-y-8">
          {/* Heading with improved typography scale */}
          <div className="space-y-4">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight">
              Start your journey to finding the{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                perfect place
              </span>{" "}
              to call home
            </h1>
            
            <p className="text-lg sm:text-xl lg:text-2xl text-gray-100 max-w-3xl mx-auto leading-relaxed">
              Explore our wide range of rental properties tailored to fit your
              lifestyle and needs!
            </p>
          </div>

          {/* Enhanced Search Form */}
          <div className="max-w-2xl mx-auto">
            <div 
              className="flex flex-col sm:flex-row gap-3 sm:gap-0 p-2 bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl"
              role="search"
              aria-label="Property location search"
            >
              <div className="flex-1">
                <label htmlFor="location-search" className="sr-only">
                  Search by city, neighborhood or address
                </label>
                <Input
                  id="location-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Search by city, neighborhood or address"
                  className="w-full h-12 sm:h-14 px-6 text-base bg-white border-0 rounded-xl sm:rounded-l-xl sm:rounded-r-none focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  disabled={isSearching}
                  aria-describedby="search-help"
                />
                <div id="search-help" className="sr-only">
                  Enter a location to search for rental properties
                </div>
              </div>
              
              <Button
                onClick={handleLocationSearch}
                disabled={isSearching || !searchQuery.trim()}
                className="h-12 sm:h-14 px-8 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold rounded-xl sm:rounded-l-none sm:rounded-r-xl border-0 transition-all duration-200 flex items-center justify-center gap-2"
                aria-label={isSearching ? "Searching..." : "Search for properties"}
              >
                {isSearching ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Search className="w-5 h-5" />
                )}
                <span className="hidden sm:inline">
                  {isSearching ? "Searching..." : "Search"}
                </span>
              </Button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center"
        >
          <div className="w-1 h-3 bg-white/70 rounded-full mt-2" />
        </motion.div>
      </div>
    </section>
  );
};

// Enhanced Property Card Component
interface CardProps {
  property: {
    id: string;
    name: string;
    photoUrls?: string[];
    isPetsAllowed?: boolean;
    isParkingIncluded?: boolean;
    location?: {
      address: string;
      city: string;
    };
    averageRating: number;
    numberOfReviews: number;
    pricePerMonth: number;
    beds: number;
    baths: number;
    squareFeet: number;
  };
  isFavorite?: boolean;
  onFavoriteToggle?: () => void;
  showFavoriteButton?: boolean;
  propertyLink?: string;
}

const Card: React.FC<CardProps> = ({
  property,
  isFavorite = false,
  onFavoriteToggle,
  showFavoriteButton = true,
  propertyLink,
}) => {
  const [imgSrc, setImgSrc] = useState(
    property.photoUrls?.[0] || "/placeholder.jpg"
  );
  const [imageLoading, setImageLoading] = useState(true);

  const handleImageLoad = () => {
    setImageLoading(false);
  };

  const handleImageError = () => {
    setImgSrc("/placeholder.jpg");
    setImageLoading(false);
  };

  const CardContent = () => (
    <>
      {/* Image Section with improved loading state */}
      <div className="relative overflow-hidden group">
        <div className="w-full h-48 sm:h-52 lg:h-56 relative bg-gray-100">
          {imageLoading && (
            <div className="absolute inset-0 bg-gray-200 animate-pulse flex items-center justify-center">
              <House className="w-8 h-8 text-gray-400" />
            </div>
          )}
          
          <Image
            src={imgSrc}
            alt={`${property.name} - ${property.beds} bedroom property in ${property.location?.city}`}
            fill
            className={`object-cover transition-all duration-300 group-hover:scale-105 ${
              imageLoading ? 'opacity-0' : 'opacity-100'
            }`}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            onLoad={handleImageLoad}
            onError={handleImageError}
          />
        </div>

        {/* Property Tags */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          {property.isPetsAllowed && (
            <span className="bg-green-500/90 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
              Pet Friendly
            </span>
          )}
          {property.isParkingIncluded && (
            <span className="bg-blue-500/90 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
              Parking
            </span>
          )}
        </div>

        {/* Favorite Button */}
        {showFavoriteButton && onFavoriteToggle && (
          <button
            className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm hover:bg-white active:scale-95 transition-all duration-200 rounded-full p-2 shadow-md focus:outline-none focus:ring-2 focus:ring-red-500"
            onClick={onFavoriteToggle}
            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
          >
            <Heart
              className={`w-5 h-5 transition-colors ${
                isFavorite ? "text-red-500 fill-red-500" : "text-gray-600"
              }`}
            />
          </button>
        )}
      </div>

      {/* Content Section */}
      <div className="p-4 sm:p-5 space-y-4">
        {/* Title and Location */}
        <div className="space-y-2">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 line-clamp-2">
            {property.name}
          </h2>
          
          {property.location && (
            <p className="text-gray-600 text-sm sm:text-base">
              {property.location.address}, {property.location.city}
            </p>
          )}
        </div>

        {/* Rating and Price Row */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-4">
          <div className="flex items-center">
            <div className="flex items-center" role="img" aria-label={`Rating: ${property.averageRating.toFixed(1)} out of 5 stars`}>
              <Star className="w-4 h-4 text-yellow-400 mr-1" />
              <span className="font-semibold text-gray-900">
                {property.averageRating.toFixed(1)}
              </span>
            </div>
            <span className="text-gray-600 ml-2 text-sm">
              ({property.numberOfReviews} {property.numberOfReviews === 1 ? 'Review' : 'Reviews'})
            </span>
          </div>
          
          <div className="text-right sm:text-left">
            <span className="text-2xl font-bold text-gray-900">
              ${property.pricePerMonth.toLocaleString()}
            </span>
            <span className="text-gray-600 text-base font-normal ml-1">
              /month
            </span>
          </div>
        </div>

        {/* Divider */}
        <hr className="border-gray-200" />

        {/* Property Features */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4 text-gray-600">
          <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-start text-center sm:text-left">
            <Bed className="w-5 h-5 mb-1 sm:mb-0 sm:mr-2 text-gray-500" />
            <span className="text-sm sm:text-base font-medium">
              {property.beds} {property.beds === 1 ? 'Bed' : 'Beds'}
            </span>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-start text-center sm:text-left">
            <Bath className="w-5 h-5 mb-1 sm:mb-0 sm:mr-2 text-gray-500" />
            <span className="text-sm sm:text-base font-medium">
              {property.baths} {property.baths === 1 ? 'Bath' : 'Baths'}
            </span>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-start text-center sm:text-left">
            <House className="w-5 h-5 mb-1 sm:mb-0 sm:mr-2 text-gray-500" />
            <span className="text-sm sm:text-base font-medium">
              {property.squareFeet.toLocaleString()} sq ft
            </span>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <article className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 w-full transform hover:-translate-y-1 focus-within:ring-2 focus-within:ring-blue-500">
      {propertyLink ? (
        <Link
          href={propertyLink}
          className="block focus:outline-none"
          scroll={false}
          aria-label={`View details for ${property.name}`}
        >
          <CardContent />
        </Link>
      ) : (
        <CardContent />
      )}
    </article>
  );
};

export { HeroSection, Card };
"use client";

import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
import { Skeleton } from '@/components/ui/skeleton';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';

interface MapViewProps {
  userLocation: GeolocationCoordinates | null;
}

const containerStyle = {
  width: '100%',
  height: '400px',
  borderRadius: '0.5rem'
};

export function MapView({ userLocation }: MapViewProps) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ""
  });

  const userMapImage = PlaceHolderImages.find(p => p.id === 'user-map');

  if (loadError) {
    return (
        <div className="w-full max-w-4xl h-[400px] rounded-lg overflow-hidden relative">
            {userMapImage && 
                <Image 
                    src={userMapImage.imageUrl} 
                    alt={userMapImage.description}
                    fill
                    style={{objectFit: 'cover'}}
                    data-ai-hint={userMapImage.imageHint}
                />
            }
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <p className="text-white text-center">Error loading map. Please ensure you have a valid API key.</p>
            </div>
        </div>
    );
  }

  if (!isLoaded || !userLocation) {
    return <Skeleton className="w-full max-w-4xl h-[400px] rounded-lg" />;
  }

  const center = {
    lat: userLocation.latitude,
    lng: userLocation.longitude
  };

  return (
    <div className="w-full max-w-4xl">
        <GoogleMap
          mapContainerStyle={containerStyle}
          center={center}
          zoom={15}
        >
          <Marker position={center} />
        </GoogleMap>
    </div>
  );
}

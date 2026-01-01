
"use client";

import { GoogleMap, useJsApiLoader, MarkerF } from '@react-google-maps/api';
import { Skeleton } from '@/components/ui/skeleton';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';
import { Ambulance, Hospital } from '@/lib/types';
import { useEffect, useState } from 'react';

interface MapViewProps {
  userLocation: GeolocationCoordinates | null;
  ambulance?: Ambulance;
  hospitals?: Hospital[];
}

const containerStyle = {
  width: '100%',
  height: '500px',
  borderRadius: '0.5rem'
};

export function MapView({ userLocation, ambulance, hospitals }: MapViewProps) {
  const [map, setMap] = useState<google.maps.Map | null>(null);

  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ""
  });

  const userMapImage = PlaceHolderImages.find(p => p.id === 'user-map');

  useEffect(() => {
    if (map && userLocation && isLoaded) {
        const bounds = new window.google.maps.LatLngBounds();
        bounds.extend({ lat: userLocation.latitude, lng: userLocation.longitude });

        if (ambulance) {
            bounds.extend(ambulance.location);
        }
        if(hospitals) {
            hospitals.forEach(h => bounds.extend(h.location));
        }

        map.fitBounds(bounds);
        
        const zoom = map.getZoom();
        if(zoom && zoom > 15) {
            map.setZoom(14);
        }
    }
  }, [userLocation, ambulance, hospitals, map, isLoaded]);


  if (loadError) {
    return (
        <div className="w-full max-w-4xl h-[500px] rounded-lg overflow-hidden relative flex flex-col items-center justify-center bg-muted text-center p-4">
            <p className="font-semibold text-destructive text-lg">Map Error: API Key is missing or invalid.</p>
            <p className="text-muted-foreground mt-2">
              Please add your Google Maps API key to the <code className="font-mono bg-card px-1 py-0.5 rounded">.env</code> file in your project root.
            </p>
             <p className="text-muted-foreground text-sm mt-1">
              It should look like: <code className="font-mono bg-card px-1 py-0.5 rounded">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="YOUR_KEY_HERE"</code>
            </p>
        </div>
    );
  }

  if (!isLoaded) {
    return <Skeleton className="w-full max-w-4xl h-[500px] rounded-lg" />;
  }

  const USER_ICON = {
      path: 'M-1.54,21.52c-2.4-3.52-3.95-6.1-3.95-7.72,0-3.41,2.75-6.15,6.15-6.15s6.15,2.75,6.15,6.15c0,1.62-1.55,4.2-3.95,7.72-.85,1.25-1.4,1.98-2.2,1.98s-1.35-.73-2.2-1.98zM.6,10.25c-1.77,0-3.2-1.43-3.2-3.2s1.43-3.2,3.2-3.2,3.2,1.43,3.2,3.2-1.43,3.2-3.2,3.2z',
      fillColor: '#1976D2',
      fillOpacity: 1,
      strokeWeight: 0,
      rotation: 0,
      scale: 1.5,
      anchor: new window.google.maps.Point(0, 20),
  };
  
  const AMBULANCE_ICON = {
      url: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="%23FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-ambulance"><path d="M10 10H6"/><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.684-.949V8a1 1 0 0 0-1-1h-1a1 1 0 0 0-1 1v1.18a1 1 0 0 1-.684.949l-1.923.641A1 1 0 0 0 12 13.72V17a1 1 0 0 0 1 1h2"/><path d="M8 8v4"/><circle cx="17" cy="20" r="2"/><circle cx="7" cy="20" r="2"/></svg>`,
      scaledSize: new window.google.maps.Size(40, 40),
      origin: new window.google.maps.Point(0, 0),
      anchor: new window.google.maps.Point(20, 20),
      labelOrigin: new window.google.maps.Point(20, -10)
  };
  
  const HOSPITAL_ICON = {
      path: 'M12 2L2 7v13h20V7L12 2zm0 2.83L17.17 8H6.83L12 4.83zM4 9h16v10H4V9zm7 1v8h2v-3h3v-2h-3v-3h-2z',
      fillColor: '#D32F2F',
      fillOpacity: 1,
      strokeWeight: 0,
      scale: 1.2,
      anchor: new window.google.maps.Point(12, 12),
  };

  const center = userLocation ? {
    lat: userLocation.latitude,
    lng: userLocation.longitude
  } : { lat: 28.6139, lng: 77.2090 }; // Default to Delhi

  return (
    <div className="w-full max-w-4xl">
        <GoogleMap
          mapContainerStyle={containerStyle}
          center={center}
          zoom={12}
          onLoad={setMap}
          options={{
            disableDefaultUI: true,
            zoomControl: true,
          }}
        >
          {userLocation && (
            <MarkerF 
              position={{ lat: userLocation.latitude, lng: userLocation.longitude }} 
              title="Your Location"
              icon={USER_ICON}
            />
          )}
          {ambulance && (
             <MarkerF 
                position={ambulance.location} 
                title={`Ambulance ${ambulance.id}`}
                icon={AMBULANCE_ICON}
                label={{ text: 'Ambulance', color: 'white', fontWeight: 'bold' }}
              />
          )}
          {hospitals && hospitals.map(hospital => (
            <MarkerF
                key={hospital.id}
                position={hospital.location}
                title={`${hospital.name}\nBeds: ${hospital.icuBeds}`}
                icon={HOSPITAL_ICON}
            />
          ))}
        </GoogleMap>
    </div>
  );
}

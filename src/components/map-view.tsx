
"use client";

import { GoogleMap, useJsApiLoader, MarkerF } from '@react-google-maps/api';
import { Skeleton } from '@/components/ui/skeleton';
import { Ambulance, Hospital } from '@/lib/types';
import { useEffect, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';


interface MapViewProps {
  userLocation: GeolocationCoordinates | null;
  ambulance?: Ambulance;
  hospitals?: Hospital[];
}

const containerStyle = {
  width: '100%',
  height: '100%',
  borderRadius: '0.75rem' // Match parent rounded-xl
};

export function MapView({ userLocation, ambulance, hospitals }: MapViewProps) {
  const [map, setMap] = useState<google.maps.Map | null>(null);

  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ""
  });

  useEffect(() => {
    if (map && userLocation && isLoaded && window.google) {
        const bounds = new window.google.maps.LatLngBounds();
        bounds.extend({ lat: userLocation.latitude, lng: userLocation.longitude });

        if (ambulance) {
            bounds.extend(ambulance.location);
        }
        if(hospitals) {
            hospitals.forEach(h => bounds.extend(h.location));
        }

        map.fitBounds(bounds, 100); // 100px padding
        
        const listener = window.google.maps.event.addListener(map, 'idle', () => {
          if (map.getZoom()! > 15) map.setZoom(15);
          window.google.maps.event.removeListener(listener);
        });
    }
  }, [userLocation, ambulance, hospitals, map, isLoaded]);

  if (loadError) {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-lg bg-muted p-4">
        <Alert variant="destructive" className="w-full">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Google Maps Error</AlertTitle>
            <AlertDescription>
                The map could not be loaded. This is usually because the Google Maps API key is missing or invalid. Please add your key to the <code className="font-mono bg-destructive/20 px-1 py-0.5 rounded">.env</code> file as <code className="font-mono bg-destructive/20 px-1 py-0.5 rounded">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code>.
            </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!isLoaded || !userLocation) {
    return <Skeleton className="w-full h-full rounded-lg" />;
  }
  
  // Define icons only when API is loaded
  const USER_ICON = {
      path: 'M-1.54,21.52c-2.4-3.52-3.95-6.1-3.95-7.72,0-3.41,2.75-6.15,6.15-6.15s6.15,2.75,6.15,6.15c0,1.62-1.55,4.2-3.95,7.72-.85,1.25-1.4,1.98-2.2,1.98s-1.35-.73-2.2-1.98zM.6,10.25c-1.77,0-3.2-1.43-3.2-3.2s1.43-3.2,3.2-3.2,3.2,1.43,3.2,3.2-1.43,3.2-3.2,3.2z',
      fillColor: '#1976D2', // Medical Blue
      fillOpacity: 1,
      strokeWeight: 2,
      strokeColor: '#FFFFFF',
      rotation: 0,
      scale: 1.5,
      anchor: new window.google.maps.Point(0, 20),
  };
  
  const AMBULANCE_ICON = {
      url: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="%23D32F2F" stroke="%23FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-ambulance"><path d="M10 10H6"/><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.684-.949V8a1 1 0 0 0-1-1h-1a1 1 0 0 0-1 1v1.18a1 1 0 0 1-.684.949l-1.923.641A1 1 0 0 0 12 13.72V17a1 1 0 0 0 1 1h2"/><path d="M8 8v4"/><circle cx="17" cy="20" r="2"/><circle cx="7" cy="20" r="2"/></svg>`,
      scaledSize: new window.google.maps.Size(48, 48),
      origin: new window.google.maps.Point(0, 0),
      anchor: new window.google.maps.Point(24, 24),
  };
  
  const HOSPITAL_ICON = {
    url: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="%23FFFFFF" stroke="%23D32F2F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7v13h20V7L12 2z"/><path d="M16 16h-3v3h-2v-3H8v-2h3v-3h2v3h3v2z"/></svg>`,
      scaledSize: new window.google.maps.Size(40, 40),
      origin: new window.google.maps.Point(0, 0),
      anchor: new window.google.maps.Point(20, 20),
  };

  const center = userLocation ? {
    lat: userLocation.latitude,
    lng: userLocation.longitude
  } : { lat: 28.6139, lng: 77.2090 }; // Default to Delhi

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={center}
      zoom={12}
      onLoad={setMap}
      options={{
        disableDefaultUI: true,
        zoomControl: true,
        styles: [ // Map styles for a cleaner look
            {
              "featureType": "poi",
              "stylers": [ { "visibility": "off" } ]
            },
            {
              "featureType": "road",
              "elementType": "labels.icon",
              "stylers": [ { "visibility": "off" } ]
            },
            {
                "featureType": "transit",
                "stylers": [ { "visibility": "off" } ]
            }
        ]
      }}
    >
      {userLocation && (
        <MarkerF 
          position={{ lat: userLocation.latitude, lng: userLocation.longitude }} 
          title="Your Location"
          icon={USER_ICON}
          zIndex={10}
        />
      )}
      {ambulance && (
         <MarkerF 
            position={ambulance.location} 
            title={`Ambulance ${ambulance.id}`}
            icon={AMBULANCE_ICON}
            zIndex={5}
          />
      )}
      {hospitals && hospitals.map(hospital => (
        <MarkerF
            key={hospital.id}
            position={hospital.location}
            title={`${hospital.name}\nBeds: ${hospital.icuBeds}`}
            icon={HOSPITAL_ICON}
            zIndex={1}
        />
      ))}
    </GoogleMap>
  );
}

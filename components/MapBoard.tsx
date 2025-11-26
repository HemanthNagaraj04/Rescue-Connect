import React, { useEffect, useRef } from 'react';
import * as L from 'leaflet';
import { Agency, AgencyType, Coordinates, Incident } from '../types';

interface MapBoardProps {
  center: Coordinates;
  agencies: Agency[];
  incidents: Incident[];
  onIncidentClick: (incident: Incident) => void;
  onAgencyClick: (agency: Agency) => void;
}

const MapBoard: React.FC<MapBoardProps> = ({ 
  center, 
  agencies, 
  incidents, 
  onIncidentClick,
  onAgencyClick 
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Fix Leaflet's default icon path issues in some bundlers
    // We'll use custom divIcons anyway, but this is good practice
    
    mapInstanceRef.current = L.map(mapContainerRef.current, {
        zoomControl: false
    }).setView([center.lat, center.lng], 13);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 20
    }).addTo(mapInstanceRef.current);

    markersRef.current = L.layerGroup().addTo(mapInstanceRef.current);
    L.control.zoom({ position: 'bottomright' }).addTo(mapInstanceRef.current);

    return () => {
      mapInstanceRef.current?.remove();
      mapInstanceRef.current = null;
    };
  }, []); // Run once on mount

  // Update Markers
  useEffect(() => {
    if (!mapInstanceRef.current || !markersRef.current) return;

    markersRef.current.clearLayers();

    // Icons
    const createAgencyIcon = (type: AgencyType, isSelf: boolean) => {
        let color = 'bg-blue-500';
        let iconChar = 'A';
        
        if (isSelf) color = 'bg-green-500';
        else {
            switch(type) {
                case AgencyType.POLICE: color = 'bg-blue-600'; iconChar = 'P'; break;
                case AgencyType.FIRE: color = 'bg-red-600'; iconChar = 'F'; break;
                case AgencyType.MEDICAL: color = 'bg-red-400'; iconChar = '+'; break;
                case AgencyType.MILITARY: color = 'bg-green-700'; iconChar = 'M'; break;
                case AgencyType.MARINE: color = 'bg-cyan-600'; iconChar = '⚓'; break;
                case AgencyType.NGO: color = 'bg-yellow-500'; iconChar = 'N'; break;
            }
        }

        return L.divIcon({
            className: 'custom-div-icon',
            html: `<div class="${color} w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-white font-bold shadow-lg transform hover:scale-110 transition-transform">${iconChar}</div>`,
            iconSize: [32, 32],
            iconAnchor: [16, 16]
        });
    };

    const incidentIcon = (severity: string) => {
        let color = 'bg-orange-500';
        if (severity === 'Critical') color = 'bg-red-600 animate-pulse';
        if (severity === 'Low') color = 'bg-yellow-400';

        return L.divIcon({
            className: 'custom-div-icon',
            html: `<div class="${color} w-6 h-6 rotate-45 border-2 border-white shadow-lg"></div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12]
        });
    };

    // Render Agencies
    agencies.forEach(agency => {
        const marker = L.marker([agency.location.lat, agency.location.lng], {
            icon: createAgencyIcon(agency.type, !!agency.isSelf)
        });
        marker.on('click', () => onAgencyClick(agency));
        
        // Add a pulsing circle for self
        if (agency.isSelf) {
            const circle = L.circleMarker([agency.location.lat, agency.location.lng], {
                radius: 50,
                color: '#22c55e',
                fillOpacity: 0.1,
                weight: 1
            });
            markersRef.current?.addLayer(circle);
        }

        markersRef.current?.addLayer(marker);
    });

    // Render Incidents
    incidents.forEach(incident => {
        const marker = L.marker([incident.location.lat, incident.location.lng], {
            icon: incidentIcon(incident.severity)
        });
        marker.on('click', () => onIncidentClick(incident));
        markersRef.current?.addLayer(marker);
    });

  }, [agencies, incidents, onAgencyClick, onIncidentClick]);

  // Center map when center prop changes
  useEffect(() => {
    if (mapInstanceRef.current) {
        mapInstanceRef.current.flyTo([center.lat, center.lng], 13);
    }
  }, [center]);

  return <div ref={mapContainerRef} className="w-full h-full z-0" />;
};

export default MapBoard;

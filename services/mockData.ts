
import { Agency, AgencyStatus, AgencyType, Incident } from "../types";

// Helper to generate random coordinates near a center point
const randomGeo = (centerLat: number, centerLng: number, radius: number) => {
  const y0 = centerLat;
  const x0 = centerLng;
  const rd = radius / 111300; // about 111300 meters in one degree

  const u = Math.random();
  const v = Math.random();

  const w = rd * Math.sqrt(u);
  const t = 2 * Math.PI * v;
  const x = w * Math.cos(t);
  const y = w * Math.sin(t);

  return {
    lat: y + y0,
    lng: x + x0
  };
};

export const generateMockAgencies = (centerLat: number, centerLng: number): Agency[] => {
  const agencies: Agency[] = [
    {
      id: 'admin-001',
      name: 'Central Command (Admin)',
      type: AgencyType.ADMIN,
      status: AgencyStatus.OFFLINE,
      location: { lat: centerLat, lng: centerLng },
      contact: 'admin@rescue.com',
      email: 'admin@rescue.com',
      password: 'admin',
      role: 'Admin',
      approvalStatus: 'Approved'
    },
    {
      id: 'a1',
      name: 'Bengaluru Medical Response',
      type: AgencyType.MEDICAL,
      status: AgencyStatus.AVAILABLE,
      location: randomGeo(centerLat, centerLng, 3000),
      contact: '080-555-0101',
      role: 'Agency',
      approvalStatus: 'Approved',
      email: 'med@rescue.com',
      password: '123',
      certificate: 'Med_License_KA.pdf',
      resources: {
        vehicleCount: 5,
        personnelCount: 12,
        description: 'ALS Equipped, 24/7 Response'
      }
    },
    {
      id: 'a2',
      name: 'Fire Station Indiranagar',
      type: AgencyType.FIRE,
      status: AgencyStatus.AVAILABLE,
      location: randomGeo(centerLat, centerLng, 4000),
      contact: '080-555-0102',
      role: 'Agency',
      approvalStatus: 'Approved',
      certificate: 'Fire_Dept_Cert.pdf',
      resources: {
        vehicleCount: 3,
        personnelCount: 20,
        description: 'Heavy Pumpers, Ladder Truck'
      }
    },
    {
      id: 'a3',
      name: 'City Police Patrol 9',
      type: AgencyType.POLICE,
      status: AgencyStatus.BUSY,
      location: randomGeo(centerLat, centerLng, 2500),
      contact: '100',
      role: 'Agency',
      approvalStatus: 'Approved',
      certificate: 'Police_Auth.pdf',
      resources: {
        vehicleCount: 2,
        personnelCount: 4,
        description: 'Rapid Action Force'
      }
    },
    {
      id: 'a4',
      name: 'Karnataka Relief NGO',
      type: AgencyType.NGO,
      status: AgencyStatus.AVAILABLE,
      location: randomGeo(centerLat, centerLng, 5000),
      contact: '080-555-0104',
      role: 'Agency',
      approvalStatus: 'Approved',
      certificate: 'NGO_Reg_2024.pdf',
      resources: {
        vehicleCount: 2,
        personnelCount: 15,
        description: 'Food & Medical Supply Kits'
      }
    },
    {
      id: 'a5',
      name: 'NDRF Team 6',
      type: AgencyType.MILITARY,
      status: AgencyStatus.AVAILABLE,
      location: randomGeo(centerLat, centerLng, 6000),
      contact: '080-555-0105',
      role: 'Agency',
      approvalStatus: 'Approved',
      certificate: 'Govt_Order_NDRF.pdf',
      resources: {
        vehicleCount: 4,
        personnelCount: 30,
        description: 'Flood Rescue Boats, Diving Gear'
      }
    }
  ];
  return agencies;
};

export const generateMockIncidents = (centerLat: number, centerLng: number): Incident[] => {
  return [
    {
      id: 'i1',
      title: 'Urban Flash Flood',
      description: 'Heavy rains causing waterlogging in low-lying residential layouts. Residents trapped on first floors.',
      location: randomGeo(centerLat, centerLng, 2000),
      severity: 'High',
      status: 'New',
      timestamp: new Date(),
      type: 'Flood'
    },
    {
      id: 'i2',
      title: 'Highway Collision',
      description: 'Multi-vehicle accident on the elevated flyover near Electronic City.',
      location: randomGeo(centerLat, centerLng, 4500),
      severity: 'Medium',
      status: 'Assigned',
      timestamp: new Date(Date.now() - 3600000), // 1 hour ago
      type: 'Traffic Accident',
      assignedAgencyId: 'a3' // Example assignment
    },
    {
      id: 'i3',
      title: 'Industrial Fire',
      description: 'Chemical factory fire in Peenya Industrial Area. Risk of toxic smoke.',
      location: randomGeo(centerLat, centerLng, 3500),
      severity: 'Critical',
      status: 'New',
      timestamp: new Date(Date.now() - 1800000), // 30 mins ago
      type: 'Fire'
    }
  ];
};

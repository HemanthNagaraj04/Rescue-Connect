
export enum AgencyType {
  POLICE = 'Police',
  FIRE = 'Fire Dept',
  MEDICAL = 'Ambulance',
  NGO = 'NGO/Relief',
  MILITARY = 'Military/Guard',
  MARINE = 'Coast Guard/Marine',
  ADMIN = 'Admin'
}

export enum AgencyStatus {
  AVAILABLE = 'Available',
  BUSY = 'Dispatched',
  OFFLINE = 'Offline'
}

export type ApprovalStatus = 'Pending' | 'Approved' | 'Rejected';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Agency {
  id: string;
  name: string;
  type: AgencyType;
  status: AgencyStatus;
  location: Coordinates;
  contact: string;
  isSelf?: boolean; // Is this the current user?
  
  // Auth & RBAC
  email?: string;
  password?: string;
  role: 'Admin' | 'Agency';
  approvalStatus: ApprovalStatus;
  certificate?: string; // Mock file name/url
  
  // Resource Details
  resources?: {
    vehicleCount: number;
    personnelCount: number;
    description?: string;
  };
}

export interface Incident {
  id: string;
  title: string;
  description: string;
  location: Coordinates;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'New' | 'Assigned' | 'Resolved';
  timestamp: Date;
  type: string;
  assignedAgencyId?: string; // ID of the agency assigned to this incident
}

export interface AIAnalysisResult {
  priority: string;
  requiredResources: string[];
  actionPlan: string[];
  estimatedRisk: string;
}

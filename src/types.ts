/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'admin' | 'pengurus' | 'anggota';
export type UserStatus = 'Pending' | 'Active' | 'Rejected';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  points: number;
  university?: string;
  major?: string;
  generation?: string; // e.g., "GenBI 11", "GenBI 12"
  phone?: string;
  avatarUrl?: string;
  createdAt: string;
  status: UserStatus;
}

export interface WorkProgram {
  id: string;
  title: string;
  description: string;
  division: string; // e.g., "Pendidikan", "Kewirausahaan", "Sosial", "Media"
  status: 'planning' | 'ongoing' | 'completed';
  pointsReward: number;
  targetParticipants: number;
  budget?: string;
  headOfProgram?: string; // Name of person in charge
  createdAt: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  pointsReward: number;
  qrCodeUid: string; // Used for scanning QR code to mark attendance
  created_by: string;
  createdAt: string;
  userRegistered?: boolean;
  userAttended?: boolean;
}

export interface EventRegistration {
  id: string;
  eventId: string;
  userId: string;
  status: 'registered' | 'attended';
  registeredAt: string;
  attendedAt?: string;
  // Joined fields for display
  eventTitle?: string;
  eventDate?: string;
  eventLocation?: string;
  userName?: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: 'info' | 'important' | 'beasiswa' | 'bi'; // General, Urgent, Scholarship, Bank Indonesia
  created_by: string;
  createdAt: string;
}

export interface ForumPost {
  id: string;
  title: string;
  content: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  createdAt: string;
  replies: ForumReply[];
}

export interface ForumReply {
  id: string;
  content: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  createdAt: string;
}

export interface BankMaterial {
  id: string;
  title: string;
  description: string;
  category: 'materi_bi' | 'leadership' | 'skill_training' | 'laporan';
  fileUrl: string;
  fileSize: string;
  downloadCount: number;
  uploadedBy: string;
  createdAt: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  date: string;
}

export interface PointHistory {
  id: string;
  userId: string;
  activityName: string;
  pointsChange: number; // e.g., +50, -10
  type: 'earn' | 'redeem' | 'penalty';
  createdAt: string;
}

export interface OrganizationStats {
  totalMembers: number;
  totalEvents: number;
  totalPrograms: number;
  totalPoints: number;
  averagePoints: number;
  divisionParticipation: { [key: string]: number };
  eventAttendanceRate: number;
}

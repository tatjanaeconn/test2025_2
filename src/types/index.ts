// User Types
export interface User {
  id: string;
  email: string;
  name: string;
  handicap: number;
  handicapHistory: HandicapEntry[];
  createdAt: Date;
}

export interface HandicapEntry {
  date: Date;
  handicap: number;
  round?: string; // Reference to round ID
}

// Round Planning Types
export interface GolfRound {
  id: string;
  date: Date;
  course: string;
  teeTime: string;
  organizer: string;
  participants: Participant[];
  maxParticipants: number;
  notes?: string;
  createdAt: Date;
}

export interface Participant {
  userId: string;
  userName: string;
  status: 'confirmed' | 'declined' | 'pending';
  confirmedAt?: Date;
}

// Chat Types
export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: Date;
  read: string[]; // User IDs who have read the message
}

// Scoring Types
export interface Scorecard {
  id: string;
  roundId: string;
  userId: string;
  userName: string;
  course: string;
  date: Date;
  holes: HoleScore[];
  totalScore: number;
  verified: boolean;
  verifiedBy?: string[];
  createdAt: Date;
}

export interface HoleScore {
  holeNumber: number;
  par: number;
  score: number;
  putts?: number;
  fairwayHit?: boolean;
  greenInRegulation?: boolean;
}

export interface Course {
  id: string;
  name: string;
  location: string;
  holes: CourseHole[];
  totalPar: number;
}

export interface CourseHole {
  number: number;
  par: number;
  length: number;
  handicap: number;
}

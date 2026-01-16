export type UserRole = 'USER' | 'ADMIN';
export type MarketStatus = 'UPCOMING' | 'LIVE' | 'CLOSED' | 'RESOLVED';
export type BetType = 'YES' | 'NO';

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  balance: number;
  avatar: string;
  totalPredictions: number;
  totalWins: number;
  joinedAt: string;
  phoneNumber?: string;
}

export interface Market {
  id: string;
  question: string;
  description: string;
  image: string;
  category: string;
  endTime: string;
  status: MarketStatus;
  outcome?: boolean; // true = Yes, false = No
  volume: number;
  yesPrice: number;
  noPrice: number;
  totalYesAmount: number;
  totalNoAmount: number;
  createdBy: string; // Admin ID
  createdAt: string;
}

export interface Bet {
  id: string;
  userId: string;
  marketId: string;
  type: BetType;
  amount: number;
  priceAtBet: number;
  potentialReturn: number;
  timestamp: string;
  status: 'ACTIVE' | 'WON' | 'LOST';
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  read: boolean;
  timestamp: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'DEPOSIT' | 'WITHDRAWAL' | 'BET' | 'WIN' | 'REFUND';
  amount: number;
  description: string;
  timestamp: string;
}

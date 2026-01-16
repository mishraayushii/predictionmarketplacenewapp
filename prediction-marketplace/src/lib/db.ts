import { User, Market, Bet, Notification, Transaction } from './types';
// Forced reload: 2026-01-16T18:03:00IST

// Mock Data Generators
const generateId = () => Math.random().toString(36).substr(2, 9);

// Initial Data
const INITIAL_MARKETS: Market[] = [
    {
      id: '1',
      question: 'Will Bitcoin hit $100k in 2026?',
      description: 'Prediction market for Bitcoin price action in 2026.',
      image: 'https://cryptologos.cc/logos/bitcoin-btc-logo.png',
      endTime: '2026-12-31T23:59:59Z',
      category: 'Crypto',
      status: 'LIVE',
      volume: 12500,
      yesPrice: 32,
      noPrice: 68,
      totalYesAmount: 3200,
      totalNoAmount: 6800,
      createdBy: 'admin',
      createdAt: new Date().toISOString(),
    },
    {
      id: '2',
      question: 'Will Space X land on Mars by 2030?',
      description: 'SpaceX starship mission to Mars.',
      image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/SpaceX_Starship_SN8_launch_pad.jpg/640px-SpaceX_Starship_SN8_launch_pad.jpg',
      endTime: '2030-01-01T00:00:00Z',
      category: 'Science',
      status: 'LIVE',
      volume: 5000,
      yesPrice: 15,
      noPrice: 85,
      totalYesAmount: 750,
      totalNoAmount: 4250,
      createdBy: 'admin',
      createdAt: new Date().toISOString(),
    }
];

const INITIAL_USERS: User[] = [
    {
        id: 'admin',
        username: 'Admin User',
        email: 'admin@probo.clone',
        role: 'ADMIN',
        balance: 100000,
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
        totalPredictions: 0,
        totalWins: 0,
        joinedAt: new Date().toISOString(),
    },
    {
        id: 'user',
        username: 'Demo User',
        email: 'user@probo.clone',
        role: 'USER',
        balance: 1000,
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=user',
        totalPredictions: 0,
        totalWins: 0,
        joinedAt: new Date().toISOString(),
    }
];

import fs from 'fs';
import path from 'path';

// ... (previous imports and types remain) ... 
// (Mock Generators & Initial Data remain SAME) -> I will invoke them manually if file is empty
const DB_FILE = path.join(process.cwd(), 'data', 'db.json');

class DatabaseService {
    users: User[] = [];
    markets: Market[] = [];
    bets: Bet[] = [];
    transactions: Transaction[] = [];
    notifications: Notification[] = [];
    otpStore: Map<string, string> = new Map();

    constructor() {
        this.load();
    }

    public load() {
        try {
            if (fs.existsSync(DB_FILE)) {
                const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
                this.users = data.users || [];
                this.markets = data.markets || [];
                this.bets = data.bets || [];
                this.transactions = data.transactions || [];
                this.notifications = data.notifications || [];
            } else {
                // Initialize with defaults
                this.users = [...INITIAL_USERS];
                this.markets = [...INITIAL_MARKETS];
                this.save();
            }
        } catch (e) {
            console.error('Failed to load DB:', e);
            this.users = [...INITIAL_USERS];
            this.markets = [...INITIAL_MARKETS];
        }
    }

    private save() {
        try {
            const data = {
                users: this.users,
                markets: this.markets,
                bets: this.bets,
                transactions: this.transactions,
                notifications: this.notifications
            };
            if (!fs.existsSync(path.dirname(DB_FILE))) {
                fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
            }
            fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
        } catch (e) {
            console.error('Failed to save DB:', e);
        }
    }

    // ... (rest of methods) ...
    // Every method that modifies state must call this.save() at the end

    // OTP Methods (No persistence needed for OTP usually, but let's keep it in memory)
     saveOtp(identifier: string, code: string) {
        this.otpStore.set(identifier, code);
        setTimeout(() => this.otpStore.delete(identifier), 5 * 60 * 1000); 
    }

    verifyOtp(identifier: string, code: string): boolean {
        const stored = this.otpStore.get(identifier);
        if (stored === code) {
            this.otpStore.delete(identifier);
            return true;
        }
        return false;
    }

    // --- Users ---
    getUserByEmail(email: string): User | undefined {
        return this.users.find(u => u.email === email);
    }
    getUserById(id: string): User | undefined {
        return this.users.find(u => u.id === id);
    }

    createUser(user: Omit<User, 'id' | 'role' | 'balance' | 'totalPredictions' | 'totalWins' | 'joinedAt'>): User {
        const newUser: User = {
            ...user,
            id: generateId(),
            role: 'USER',
            balance: 1000, 
            totalPredictions: 0,
            totalWins: 0,
            joinedAt: new Date().toISOString(),
        };
        this.users.push(newUser);
        this.save(); // Persist
        return newUser;
    }

    updateUserBalance(userId: string, amount: number, type: Transaction['type'], description: string) {
        const user = this.getUserById(userId);
        if (!user) return;
        
        user.balance += amount;
        this.transactions.push({
            id: generateId(),
            userId,
            type,
            amount,
            description,
            timestamp: new Date().toISOString(),
        });
        this.save(); // Persist
    }

    // --- Markets ---
    getMarkets(): Market[] {
        return this.markets;
    }
    getMarketById(id: string): Market | undefined {
        return this.markets.find(m => m.id === id);
    }

    createMarket(marketData: Omit<Market, 'id' | 'status' | 'volume' | 'yesPrice' | 'noPrice' | 'totalYesAmount' | 'totalNoAmount' | 'createdAt'>): Market {
        const newMarket: Market = {
            ...marketData,
            id: generateId(),
            status: 'LIVE',
            volume: 0,
            yesPrice: 50,
            noPrice: 50,
            totalYesAmount: 0,
            totalNoAmount: 0,
            createdAt: new Date().toISOString(),
        };
        this.markets.unshift(newMarket);
        this.save(); // Persist
        return newMarket;
    }

    updateMarketStatus(id: string, status: Market['status'], outcome?: boolean) {
        const market = this.getMarketById(id);
        if (!market) return;
        market.status = status;
        if (outcome !== undefined) market.outcome = outcome;
        
        if (status === 'RESOLVED' && outcome !== undefined) {
             this.resolveBets(id, outcome);
        }
        this.save(); // Persist
    }

    // --- Betting ---
    placeBet(userId: string, marketId: string, type: 'YES' | 'NO', amount: number): Bet | null {
        const market = this.getMarketById(marketId);
        const user = this.getUserById(userId);
        
        console.log(`[DB] placeBet attempt: User=${userId}, Market=${marketId}, Status=${market?.status}, UserBalance=${user?.balance}, Amount=${amount}`);

        if (!market || !user) {
            console.error('[DB] placeBet failed: Market or User not found');
            return null;
        }
        
        if (market.status !== 'LIVE' && market.status !== 'UPCOMING') {
            console.error(`[DB] placeBet failed: Market status is ${market.status}`);
            return null;
        }

        // Auto-correct status if it was UPCOMING but someone is betting on it
        if (market.status === 'UPCOMING') {
            console.log(`[DB] Auto-starting market ${marketId}`);
            market.status = 'LIVE';
        }

        // Deduct Balance (updateUserBalance handles save, but we do more things here, so optimize or just save once at end)
        // For simplicity, we'll let updateUserBalance save, and then save again. 
        // Or refactor to internal methods. 
        // Let's manually do it to avoid saving multiple times or infinite loops if I change updateUserBalance logic later.
        
        user.balance -= amount;
        
        this.transactions.push({
            id: generateId(),
            userId,
            type: 'BET',
            amount: -amount,
            description: `Bet on ${market.question} (${type})`,
            timestamp: new Date().toISOString()
        });

        // Update Market Pool
        if (type === 'YES') {
            market.totalYesAmount += amount;
        } else {
            market.totalNoAmount += amount;
        }
        market.volume += amount;

        // Recalculate Odds
        const totalPool = market.totalYesAmount + market.totalNoAmount;
        if (totalPool > 0) {
            market.yesPrice = parseFloat(((market.totalYesAmount / totalPool) * 100).toFixed(1));
            market.noPrice = parseFloat(((market.totalNoAmount / totalPool) * 100).toFixed(1));
        }

        // Record Bet
        const newBet: Bet = {
            id: generateId(),
            userId,
            marketId,
            type,
            amount,
            priceAtBet: type === 'YES' ? market.yesPrice : market.noPrice,
            potentialReturn: 0,
            timestamp: new Date().toISOString(),
            status: 'ACTIVE'
        };
        this.bets.push(newBet);
        user.totalPredictions += 1;

        this.save(); // Persist State
        return newBet;
    }

    private resolveBets(marketId: string, outcome: boolean) {
        const marketBets = this.bets.filter(b => b.marketId === marketId && b.status === 'ACTIVE');
        const market = this.getMarketById(marketId);
        if(!market) return;

        const winners = marketBets.filter(b => (outcome && b.type === 'YES') || (!outcome && b.type === 'NO'));
        const totalPool = market.totalYesAmount + market.totalNoAmount;
        const winningPool = outcome ? market.totalYesAmount : market.totalNoAmount;

        winners.forEach(bet => {
             let payout = 0;
             if (winningPool > 0) {
                 payout = (bet.amount / winningPool) * totalPool;
             }
             
             // Update User manually to bundle save
             const user = this.getUserById(bet.userId);
             if(user) {
                 user.balance += payout;
                 user.totalWins += 1;
                 this.transactions.push({
                    id: generateId(),
                    userId: user.id,
                    type: 'WIN',
                    amount: payout,
                    description: `Win: ${market.question}`,
                    timestamp: new Date().toISOString(),
                });
             }

             bet.status = 'WON';
             bet.potentialReturn = payout;
        });

        const losers = marketBets.filter(b => !((outcome && b.type === 'YES') || (!outcome && b.type === 'NO')));
        losers.forEach(b => b.status = 'LOST');
        
        // Save is called by caller (updateMarketStatus)
    }
}

// Global Singleton
const globalForDb = globalThis as unknown as { db: DatabaseService };
export const db = globalForDb.db || new DatabaseService();
if (process.env.NODE_ENV !== 'production') globalForDb.db = db;

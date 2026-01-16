import { Market, UserPortfolio } from './types';

export const markets: Market[] = [
  {
    id: '1',
    question: 'Will Bitcoin hit $100k in 2026?',
    image: 'https://cryptologos.cc/logos/bitcoin-btc-logo.png', 
    endTime: '2026-12-31T23:59:59Z',
    category: 'Crypto',
    volume: 1250000,
    yesPrice: 32,
    noPrice: 68,
    resolved: false,
  },
  {
    id: '2',
    question: 'Will SpaceX land humans on Mars by 2030?',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/SpaceX_Starship_SN8_launch_pad.jpg/640px-SpaceX_Starship_SN8_launch_pad.jpg',
    endTime: '2030-01-01T00:00:00Z',
    category: 'Science',
    volume: 500000,
    yesPrice: 15,
    noPrice: 85,
    resolved: false,
  },
  {
    id: '3',
    question: 'Will India win the 2026 T20 World Cup?',
    image: 'https://upload.wikimedia.org/wikipedia/en/4/41/Flag_of_India.svg',
    endTime: '2026-06-01T00:00:00Z',
    category: 'Sports',
    volume: 2500000,
    yesPrice: 60,
    noPrice: 40,
    resolved: false,
  },
  {
    id: '4',
    question: 'Will GTA VI release before April 2026?',
    image: 'https://upload.wikimedia.org/wikipedia/en/thumb/5/52/Grand_Theft_Auto_VI.png/220px-Grand_Theft_Auto_VI.png',
    endTime: '2026-04-01T00:00:00Z',
    category: 'Gaming',
    volume: 900000,
    yesPrice: 45,
    noPrice: 55,
    resolved: false,
  },
];

export const portfolio: UserPortfolio = {
  balance: 5000,
  positions: [
    {
      marketId: '1',
      isYes: true,
      quantity: 10,
      averagePrice: 20,
    },
    {
      marketId: '3',
      isYes: true,
      quantity: 50,
      averagePrice: 55,
    }
  ],
};

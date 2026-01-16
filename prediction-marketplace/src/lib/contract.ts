export const CONTRACT_ADDRESS = "0x7f54Ac9a04Bf7E6C9849C591158a302c24cFF6C4";

export const CONTRACT_ABI = [
  "function marketCount() view returns (uint256)",
  "function createMarket(string memory _question, uint256 _duration)",
  "function placeBet(uint256 _marketId, bool _isYes) payable",
  "function resolveMarket(uint256 _marketId, bool _outcome)",
  "function claimWinnings(uint256 _marketId)",
  "function markets(uint256) view returns (uint256 id, string question, uint256 endTime, uint8 state, bool outcome, uint256 totalYesAmount, uint256 totalNoAmount)",
  "event MarketCreated(uint256 id, string question, uint256 endTime)",
  "event BetPlaced(uint256 marketId, address user, bool isYes, uint256 amount)",
  "event MarketResolved(uint256 marketId, bool outcome)",
  "event WinningsClaimed(uint256 marketId, address user, uint256 amount)"
];

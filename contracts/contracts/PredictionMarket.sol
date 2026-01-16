// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract PredictionMarket {
    enum MarketState { OPEN, CLOSED, RESOLVED }

    struct Market {
        uint id;
        string question;
        uint endTime;
        MarketState state;
        bool outcome; // true = Yes, false = No
        uint totalYesAmount;
        uint totalNoAmount;
        mapping(address => uint) yesBets;
        mapping(address => uint) noBets;
    }

    uint public marketCount;
    mapping(uint => Market) public markets;
    mapping(uint => bool) public marketExists;
    
    address public owner;

    event MarketCreated(uint id, string question, uint endTime);
    event BetPlaced(uint marketId, address user, bool isYes, uint amount);
    event MarketResolved(uint marketId, bool outcome);
    event WinningsClaimed(uint marketId, address user, uint amount);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }
    
    constructor() {
        owner = msg.sender; // Deployer becomes the owner
    }

    function createMarket(string memory _question, uint _duration) external {
        marketCount++;
        Market storage newMarket = markets[marketCount];
        newMarket.id = marketCount;
        newMarket.question = _question;
        newMarket.endTime = block.timestamp + _duration;
        newMarket.state = MarketState.OPEN;
        marketExists[marketCount] = true;

        emit MarketCreated(marketCount, _question, newMarket.endTime);
    }

    function placeBet(uint _marketId, bool _isYes) external payable {
        require(marketExists[_marketId], "Market does not exist");
        Market storage market = markets[_marketId];
        require(market.state == MarketState.OPEN, "Market is not open");
        require(block.timestamp < market.endTime, "Market has ended");
        require(msg.value > 0, "Bet amount must be greater than 0");

        if (_isYes) {
            market.yesBets[msg.sender] += msg.value;
            market.totalYesAmount += msg.value;
        } else {
            market.noBets[msg.sender] += msg.value;
            market.totalNoAmount += msg.value;
        }

        emit BetPlaced(_marketId, msg.sender, _isYes, msg.value);
    }

    function resolveMarket(uint _marketId, bool _outcome) external onlyOwner {
        require(marketExists[_marketId], "Market does not exist");
        Market storage market = markets[_marketId];
        require(market.state == MarketState.OPEN, "Market is not open");
        require(block.timestamp >= market.endTime, "Market has not ended yet");

        market.outcome = _outcome;
        market.state = MarketState.RESOLVED;

        emit MarketResolved(_marketId, _outcome);
    }

    function claimWinnings(uint _marketId) external {
        require(marketExists[_marketId], "Market does not exist");
        Market storage market = markets[_marketId];
        require(market.state == MarketState.RESOLVED, "Market is not resolved");

        uint payout = 0;
        if (market.outcome) {
            // Yes won
            uint userBet = market.yesBets[msg.sender];
            require(userBet > 0, "No winning bet");
            market.yesBets[msg.sender] = 0; // Prevent re-entrancy
            // Share of the total pool (Yes + No)
            uint totalPool = market.totalYesAmount + market.totalNoAmount;
            payout = (userBet * totalPool) / market.totalYesAmount;
        } else {
            // No won
            uint userBet = market.noBets[msg.sender];
            require(userBet > 0, "No winning bet");
            market.noBets[msg.sender] = 0;
            uint totalPool = market.totalYesAmount + market.totalNoAmount;
            payout = (userBet * totalPool) / market.totalNoAmount;
        }

        payable(msg.sender).transfer(payout);
        emit WinningsClaimed(_marketId, msg.sender, payout);
    }
}

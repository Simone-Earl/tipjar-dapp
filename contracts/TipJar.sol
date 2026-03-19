// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract TipJar {
    address payable public owner;

    event NewTip(address indexed from, string name, string message, uint256 amount);

    struct Tip {
        address tipper;
        string name;
        string message;
        uint256 amount;
    }

    Tip[] public tips;

    constructor() {
        owner = payable(msg.sender);
    }

    function sendTip(string memory _name, string memory _message) public payable {
        require(msg.value > 0, "Tip must be greater than 0");
        
        owner.transfer(msg.value);
        tips.push(Tip(msg.sender, _name, _message, msg.value));
        emit NewTip(msg.sender, _name, _message, msg.value);
    }

    function getTips() public view returns (Tip[] memory) {
        return tips;
    }
}
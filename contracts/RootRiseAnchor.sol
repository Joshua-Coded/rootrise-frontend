// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/// @title RootRiseAnchor
/// @notice Public, append-only record of the RootRise audit log.
/// The RootRise server keeps every decision (farmer verification, project approval, payments,
/// payouts, refunds) in a hash chain: each event's hash covers the one before it. Publishing the
/// latest hash here commits to the whole history up to that event. Anyone can later recompute
/// the chain from the public log and compare it with these anchors; a single edited or deleted
/// event changes every hash after it and no longer matches.
contract RootRiseAnchor is Ownable {
    /// @notice Hash of the audit chain head at each anchored sequence number
    mapping(uint256 => bytes32) public anchors;

    /// @notice Highest sequence number anchored so far
    uint256 public latestSeq;

    /// @notice Server key allowed to publish anchors. Kept separate from the owner, so a leaked
    /// server key can be revoked without losing control of the contract.
    address public publisher;

    event Anchored(uint256 indexed seq, bytes32 hash, address indexed publisher, uint256 timestamp);
    event PublisherChanged(address indexed previousPublisher, address indexed newPublisher);

    constructor(address initialOwner, address initialPublisher) Ownable(initialOwner) {
        _setPublisher(initialPublisher);
    }

    /// @notice Publishes the chain head at `seq`. Anchors only move forward and can never be overwritten.
    function anchor(uint256 seq, bytes32 hash) external {
        require(msg.sender == publisher, "Only the publisher can anchor");
        require(seq > latestSeq, "Sequence must increase");
        require(hash != bytes32(0), "Empty hash");

        anchors[seq] = hash;
        latestSeq = seq;
        emit Anchored(seq, hash, msg.sender, block.timestamp);
    }

    function setPublisher(address newPublisher) external onlyOwner {
        _setPublisher(newPublisher);
    }

    function _setPublisher(address newPublisher) private {
        require(newPublisher != address(0), "Invalid publisher");
        emit PublisherChanged(publisher, newPublisher);
        publisher = newPublisher;
    }
}

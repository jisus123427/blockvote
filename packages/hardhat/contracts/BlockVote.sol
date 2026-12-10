// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract BlockVote {
    string private constant QUESTION =
        unicode"Поддерживаете ли вы развитие децентрализованных технологий?";

    uint256 private votesFor;
    uint256 private votesAgainst;

    mapping(address => bool) private voters;

    event VoteCast(
        address indexed voter,
        bool support
    );

    function vote(bool support) external {
        require(
            !voters[msg.sender],
            "You have already voted"
        );

        voters[msg.sender] = true;

        if (support) {
            votesFor++;
        } else {
            votesAgainst++;
        }

        emit VoteCast(msg.sender, support);
    }

    function hasVoted(address voter)
        external
        view
        returns (bool)
    {
        return voters[voter];
    }

    function getResults()
        external
        view
        returns (
            string memory question,
            uint256 forVotes,
            uint256 againstVotes,
            uint256 totalVotes
        )
    {
        return (
            QUESTION,
            votesFor,
            votesAgainst,
            votesFor + votesAgainst
        );
    }
}
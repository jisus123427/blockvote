// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract BlockVote {
    struct Poll {
        uint256 id;
        string question;
        address creator;
        uint256 votesFor;
        uint256 votesAgainst;
    }

    Poll[] private polls;

    mapping(uint256 => mapping(address => bool))
        private voters;

    event VoteCast(
        uint256 indexed pollId,
        address indexed voter,
        bool support
    );

    function createPoll(string calldata question) external {
        require(
            bytes(question).length > 0,
            "Question cannot be empty"
        );

        require(
            bytes(question).length <= 500,
            "Question is too long"
        );

        uint256 pollId = polls.length;

        polls.push(
            Poll({
                id: pollId,
                question: question,
                creator: msg.sender,
                votesFor: 0,
                votesAgainst: 0
            })
        );
    }

    function vote(uint256 pollId, bool support) external {
        require(
            pollId < polls.length,
            "Poll does not exist"
        );

        require(
            !voters[pollId][msg.sender],
            "You have already voted"
        );

        voters[pollId][msg.sender] = true;

        if (support) {
            polls[pollId].votesFor++;
        } else {
            polls[pollId].votesAgainst++;
        }

        emit VoteCast(pollId, msg.sender, support);
    }

    function getResults()
        external
        view
        returns (Poll[] memory)
    {
        return polls;
    }

    function hasVoted(uint256 pollId, address voter)
        external
        view
        returns (bool)
    {
        require(
            pollId < polls.length,
            "Poll does not exist"
        );

        return voters[pollId][voter];
    }
}
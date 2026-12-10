import { expect } from "chai";
import { network } from "hardhat";

describe("BlockVote", function () {
  async function deployBlockVote() {
    const { ethers } = await network.connect();

    const [owner, voter1, voter2] = await ethers.getSigners();

    const blockVote = await ethers.deployContract("BlockVote");

    await blockVote.waitForDeployment();

    return { blockVote, owner, voter1, voter2 };
  }

  describe("Создание голосований", function () {
    it("Должен создавать голосование", async function () {
      const { blockVote, owner } = await deployBlockVote();

      await blockVote.createPoll("Поддерживаете ли вы развитие блокчейна?");

      const polls = await blockVote.getResults();

      expect(polls.length).to.equal(1);
      expect(polls[0].id).to.equal(0n);
      expect(polls[0].question).to.equal("Поддерживаете ли вы развитие блокчейна?");
      expect(polls[0].creator).to.equal(owner.address);
      expect(polls[0].votesFor).to.equal(0n);
      expect(polls[0].votesAgainst).to.equal(0n);
    });

    it("Должен запрещать создание пустого вопроса", async function () {
      const { blockVote } = await deployBlockVote();

      await expect(blockVote.createPoll("")).to.be.revertedWith("Question cannot be empty");
    });

    it("Должен запрещать слишком длинный вопрос", async function () {
      const { blockVote } = await deployBlockVote();

      await expect(blockVote.createPoll("a".repeat(501))).to.be.revertedWith("Question is too long");
    });
  });

  describe("Голосование", function () {
    it("Должен учитывать голос За", async function () {
      const { blockVote, voter1 } = await deployBlockVote();

      await blockVote.createPoll("Test poll");

      await blockVote.connect(voter1).vote(0, true);

      const polls = await blockVote.getResults();

      expect(polls[0].votesFor).to.equal(1n);
      expect(polls[0].votesAgainst).to.equal(0n);

      expect(await blockVote.hasVoted(0, voter1.address)).to.equal(true);
    });

    it("Должен учитывать голос Против", async function () {
      const { blockVote, voter1 } = await deployBlockVote();

      await blockVote.createPoll("Test poll");

      await blockVote.connect(voter1).vote(0, false);

      const polls = await blockVote.getResults();

      expect(polls[0].votesFor).to.equal(0n);
      expect(polls[0].votesAgainst).to.equal(1n);
    });

    it("Должен учитывать голоса разных пользователей", async function () {
      const { blockVote, voter1, voter2 } = await deployBlockVote();

      await blockVote.createPoll("Test poll");

      await blockVote.connect(voter1).vote(0, true);
      await blockVote.connect(voter2).vote(0, false);

      const polls = await blockVote.getResults();

      expect(polls[0].votesFor).to.equal(1n);
      expect(polls[0].votesAgainst).to.equal(1n);
    });

    it("Должен генерировать событие VoteCast", async function () {
      const { blockVote, voter1 } = await deployBlockVote();

      await blockVote.createPoll("Test poll");

      await expect(blockVote.connect(voter1).vote(0, true))
        .to.emit(blockVote, "VoteCast")
        .withArgs(0n, voter1.address, true);
    });
  });

  describe("Безопасность", function () {
    it("Должен запрещать повторное голосование", async function () {
      const { blockVote, voter1 } = await deployBlockVote();

      await blockVote.createPoll("Test poll");

      await blockVote.connect(voter1).vote(0, true);

      await expect(blockVote.connect(voter1).vote(0, false)).to.be.revertedWith("You have already voted");
    });

    it("Должен запрещать голосование по несуществующему вопросу", async function () {
      const { blockVote, voter1 } = await deployBlockVote();

      await expect(blockVote.connect(voter1).vote(0, true)).to.be.revertedWith("Poll does not exist");
    });

    it("Должен разрешать участие в разных голосованиях", async function () {
      const { blockVote, voter1 } = await deployBlockVote();

      await blockVote.createPoll("First poll");
      await blockVote.createPoll("Second poll");

      await blockVote.connect(voter1).vote(0, true);
      await blockVote.connect(voter1).vote(1, false);

      const polls = await blockVote.getResults();

      expect(polls.length).to.equal(2);
      expect(polls[0].votesFor).to.equal(1n);
      expect(polls[0].votesAgainst).to.equal(0n);
      expect(polls[1].votesFor).to.equal(0n);
      expect(polls[1].votesAgainst).to.equal(1n);

      expect(await blockVote.hasVoted(0, voter1.address)).to.equal(true);

      expect(await blockVote.hasVoted(1, voter1.address)).to.equal(true);
    });
  });
});

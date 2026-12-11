import { deployScript, artifacts } from "../rocketh/deploy.js";

export default deployScript(
  async env => {
    const { deployer } = env.namedAccounts;

    const blockVote = await env.deploy("BlockVote", {
      account: deployer,
      artifact: artifacts.BlockVote,
      args: [],
    });

    const polls = await env.read(blockVote, {
      functionName: "getResults",
    });

    console.log("BlockVote deployed:", blockVote.address);
    console.log("Initial polls:", polls);
  },
  {
    tags: ["BlockVote"],
  },
);

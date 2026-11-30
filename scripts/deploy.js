// Deploys RootRiseAnchor and prints the backend env lines that enable anchoring.
//   Local:   npm run node   (separate terminal)   then   npm run deploy:local
//   Sepolia: set SEPOLIA_URL, PRIVATE_KEY and ANCHOR_PUBLISHER in .env, then   npm run deploy:sepolia
// The deployer becomes the owner. The publisher is the server's key: ANCHOR_PUBLISHER, or on a
// local chain the second test account.
import hre from "hardhat";
import { mkdirSync, writeFileSync } from "node:fs";

const { ethers, network } = hre;

async function main() {
  const [deployer, localPublisher] = await ethers.getSigners();
  const isLocal = network.name === "localhost" || network.name === "hardhat";
  const publisher = process.env.ANCHOR_PUBLISHER || (isLocal ? localPublisher.address : undefined);
  if (!publisher) {
    throw new Error("Set ANCHOR_PUBLISHER to the address of the server's anchoring key");
  }

  console.log(`Deploying to ${network.name} from ${deployer.address}`);
  const anchor = await ethers.deployContract("RootRiseAnchor", [deployer.address, publisher]);
  await anchor.waitForDeployment();
  const address = await anchor.getAddress();
  const chainId = Number((await ethers.provider.getNetwork()).chainId);

  mkdirSync("deployments", { recursive: true });
  writeFileSync(
    `deployments/${network.name}.json`,
    JSON.stringify({ network: network.name, chainId, owner: deployer.address, publisher, anchor: address, deployedAt: new Date().toISOString() }, null, 2),
  );

  console.log(`\nRootRiseAnchor deployed at ${address}`);
  console.log("\nAdd these to rootrise_backend/.env:");
  console.log(`ANCHOR_CHAIN_ID=${chainId}`);
  console.log(`ANCHOR_CONTRACT_ADDRESS=${address}`);
  console.log(`ANCHOR_RPC_URL=${isLocal ? "http://127.0.0.1:8545" : "<your RPC URL>"}`);
  console.log(`ANCHOR_PRIVATE_KEY=<private key of ${publisher}>`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

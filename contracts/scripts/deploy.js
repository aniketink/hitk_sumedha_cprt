const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
    const [deployer] = await ethers.getSigners();
    console.error(`Deploying CopyrightVerifier with account: ${deployer.address}`);

    const balance = await ethers.provider.getBalance(deployer.address);
    console.error(`Account balance: ${ethers.formatEther(balance)} ETH`);

    const CopyrightVerifier = await ethers.getContractFactory("CopyrightVerifier");
    const contract = await CopyrightVerifier.deploy();
    await contract.waitForDeployment();

    const contractAddress = await contract.getAddress();
    console.error(`CopyrightVerifier deployed to: ${contractAddress}`);

    /* ── Write contract address to backend .env ── */
    const envPath = path.resolve(__dirname, "../../backend/.env");
    try {
        let envContent = "";
        if (fs.existsSync(envPath)) {
            envContent = fs.readFileSync(envPath, "utf-8");
        }
        if (envContent.includes("CONTRACT_ADDRESS=")) {
            envContent = envContent.replace(
                /CONTRACT_ADDRESS=.*/,
                `CONTRACT_ADDRESS=${contractAddress}`
            );
        } else {
            envContent += `\nCONTRACT_ADDRESS=${contractAddress}\n`;
        }
        fs.writeFileSync(envPath, envContent);
        console.error(`Contract address written to ${envPath}`);
    } catch (err) {
        console.error(`Could not update .env: ${err.message}`);
    }

    /* ── Write ABI for frontend / SDK consumption ── */
    const artifactPath = path.resolve(
        __dirname,
        "../artifacts/contracts/CopyrightVerifier.sol/CopyrightVerifier.json"
    );
    if (fs.existsSync(artifactPath)) {
        const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf-8"));
        const abiOut = path.resolve(__dirname, "../../backend/abi.json");
        fs.writeFileSync(abiOut, JSON.stringify(artifact.abi, null, 2));
        console.error(`ABI written to ${abiOut}`);
    }

    console.error("\n✅ Deployment complete.");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});

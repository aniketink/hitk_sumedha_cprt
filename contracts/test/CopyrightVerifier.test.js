const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CopyrightVerifier", function () {
    let verifier, owner, addr1, addr2;

    const sampleHash = ethers.encodeBytes32String("test-image-hash-01");
    const sampleTitle = "Sunset Over Mountains";
    const sampleDesc = "AI analysis: unique composition with vivid palette.";
    const sampleScore = 85;
    const sampleVerdict = "ORIGINAL";

    beforeEach(async function () {
        [owner, addr1, addr2] = await ethers.getSigners();
        const Factory = await ethers.getContractFactory("CopyrightVerifier");
        verifier = await Factory.deploy();
        await verifier.waitForDeployment();
    });

    describe("Deployment", function () {
        it("sets the deployer as owner", async function () {
            expect(await verifier.owner()).to.equal(owner.address);
        });

        it("returns correct contract info", async function () {
            const [threshold, contractOwner, total] = await verifier.getContractInfo();
            expect(threshold).to.equal(70);
            expect(contractOwner).to.equal(owner.address);
            expect(total).to.equal(0);
        });
    });

    describe("registerHash", function () {
        it("registers a new hash successfully", async function () {
            const tx = await verifier
                .connect(addr1)
                .registerHash(sampleHash, sampleTitle, sampleDesc, sampleScore, sampleVerdict);
            const receipt = await tx.wait();

            expect(await verifier.hashExists(sampleHash)).to.be.true;
            expect(await verifier.totalRegistrations()).to.equal(1);

            const record = await verifier.getRecord(sampleHash);
            expect(record.owner).to.equal(addr1.address);
            expect(record.title).to.equal(sampleTitle);
            expect(record.originalityScore).to.equal(sampleScore);
            expect(record.aiVerdict).to.equal(sampleVerdict);
            expect(record.certified).to.be.true; // 85 >= 70
        });

        it("emits HashRegistered and AIScoreRecorded events", async function () {
            await expect(
                verifier.connect(addr1).registerHash(sampleHash, sampleTitle, sampleDesc, sampleScore, sampleVerdict)
            )
                .to.emit(verifier, "HashRegistered")
                .withArgs(sampleHash, addr1.address, sampleTitle, sampleScore, sampleVerdict)
                .and.to.emit(verifier, "AIScoreRecorded")
                .withArgs(sampleHash, sampleScore, sampleVerdict);
        });

        it("emits HashCertified when score >= 70", async function () {
            await expect(
                verifier.connect(addr1).registerHash(sampleHash, sampleTitle, sampleDesc, 75, "ORIGINAL")
            ).to.emit(verifier, "HashCertified");
        });

        it("does NOT emit HashCertified when score < 70", async function () {
            await expect(
                verifier.connect(addr1).registerHash(sampleHash, sampleTitle, sampleDesc, 50, "DERIVATIVE")
            ).not.to.emit(verifier, "HashCertified");
        });

        it("reverts on duplicate hash", async function () {
            await verifier.connect(addr1).registerHash(sampleHash, sampleTitle, sampleDesc, sampleScore, sampleVerdict);
            await expect(
                verifier.connect(addr2).registerHash(sampleHash, "Other", "desc", 60, "DERIVATIVE")
            ).to.be.revertedWithCustomError(verifier, "HashAlreadyRegistered");
        });
    });

    describe("certifyHash", function () {
        it("certifies a hash that meets threshold", async function () {
            await verifier.connect(addr1).registerHash(sampleHash, sampleTitle, sampleDesc, sampleScore, sampleVerdict);
            await expect(verifier.connect(addr2).certifyHash(sampleHash))
                .to.emit(verifier, "HashCertified")
                .withArgs(sampleHash, addr2.address);

            const record = await verifier.getRecord(sampleHash);
            expect(record.certCount).to.equal(1); // auto-cert from register doesn't increment certCount in our logic; certify does
        });

        it("reverts for unregistered hash", async function () {
            const unknownHash = ethers.encodeBytes32String("unknown");
            await expect(verifier.certifyHash(unknownHash)).to.be.revertedWithCustomError(
                verifier,
                "HashNotFound"
            );
        });

        it("reverts when score below threshold", async function () {
            await verifier.connect(addr1).registerHash(sampleHash, sampleTitle, sampleDesc, 40, "SUSPICIOUS");
            await expect(verifier.certifyHash(sampleHash)).to.be.revertedWithCustomError(
                verifier,
                "ScoreBelowThreshold"
            );
        });
    });

    describe("getCertificate", function () {
        it("returns certificate data", async function () {
            await verifier.connect(addr1).registerHash(sampleHash, sampleTitle, sampleDesc, sampleScore, sampleVerdict);
            const cert = await verifier.getCertificate(sampleHash);
            expect(cert.fileHash).to.equal(sampleHash);
            expect(cert.owner).to.equal(addr1.address);
            expect(cert.title).to.equal(sampleTitle);
            expect(cert.originalityScore).to.equal(sampleScore);
            expect(cert.aiVerdict).to.equal(sampleVerdict);
            expect(cert.certified).to.be.true;
        });

        it("reverts for unregistered hash", async function () {
            const unknownHash = ethers.encodeBytes32String("unknown");
            await expect(verifier.getCertificate(unknownHash)).to.be.revertedWithCustomError(
                verifier,
                "HashNotFound"
            );
        });
    });

    describe("getUserHashes", function () {
        it("returns hashes registered by a user", async function () {
            const hash2 = ethers.encodeBytes32String("second-hash");
            await verifier.connect(addr1).registerHash(sampleHash, "Art 1", "desc1", 80, "ORIGINAL");
            await verifier.connect(addr1).registerHash(hash2, "Art 2", "desc2", 60, "DERIVATIVE");

            const hashes = await verifier.getUserHashes(addr1.address);
            expect(hashes).to.have.lengthOf(2);
            expect(hashes[0]).to.equal(sampleHash);
            expect(hashes[1]).to.equal(hash2);
        });

        it("returns empty array for unknown user", async function () {
            const hashes = await verifier.getUserHashes(addr2.address);
            expect(hashes).to.have.lengthOf(0);
        });
    });
});

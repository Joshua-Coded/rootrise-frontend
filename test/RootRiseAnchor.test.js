import hre from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import { expect } from "chai";

const { ethers } = hre;

const hashOf = (text) => ethers.keccak256(ethers.toUtf8Bytes(text));

describe("RootRiseAnchor", function () {
  async function deployFixture() {
    const [owner, publisher, stranger, newPublisher] = await ethers.getSigners();
    const anchor = await ethers.deployContract("RootRiseAnchor", [owner.address, publisher.address]);
    return { anchor, owner, publisher, stranger, newPublisher };
  }

  it("starts with the given owner and publisher and no anchors", async function () {
    const { anchor, owner, publisher } = await loadFixture(deployFixture);
    expect(await anchor.owner()).to.equal(owner.address);
    expect(await anchor.publisher()).to.equal(publisher.address);
    expect(await anchor.latestSeq()).to.equal(0n);
    expect(await anchor.anchors(1)).to.equal(ethers.ZeroHash);
  });

  it("records an anchor and emits who published it and when", async function () {
    const { anchor, publisher } = await loadFixture(deployFixture);
    await expect(anchor.connect(publisher).anchor(12, hashOf("head-12")))
      .to.emit(anchor, "Anchored")
      .withArgs(12n, hashOf("head-12"), publisher.address, (t) => t > 0n);
    expect(await anchor.anchors(12)).to.equal(hashOf("head-12"));
    expect(await anchor.latestSeq()).to.equal(12n);
  });

  it("only lets the publisher anchor, not even the owner", async function () {
    const { anchor, owner, stranger } = await loadFixture(deployFixture);
    await expect(anchor.connect(stranger).anchor(1, hashOf("x"))).to.be.revertedWith("Only the publisher can anchor");
    await expect(anchor.connect(owner).anchor(1, hashOf("x"))).to.be.revertedWith("Only the publisher can anchor");
  });

  it("never lets an anchor be overwritten or go backwards", async function () {
    const { anchor, publisher } = await loadFixture(deployFixture);
    await anchor.connect(publisher).anchor(10, hashOf("head-10"));
    await expect(anchor.connect(publisher).anchor(10, hashOf("forged"))).to.be.revertedWith("Sequence must increase");
    await expect(anchor.connect(publisher).anchor(5, hashOf("older"))).to.be.revertedWith("Sequence must increase");
    expect(await anchor.anchors(10)).to.equal(hashOf("head-10"));
  });

  it("rejects an empty hash", async function () {
    const { anchor, publisher } = await loadFixture(deployFixture);
    await expect(anchor.connect(publisher).anchor(1, ethers.ZeroHash)).to.be.revertedWith("Empty hash");
  });

  it("lets the owner replace a compromised publisher key", async function () {
    const { anchor, owner, publisher, newPublisher } = await loadFixture(deployFixture);
    await expect(anchor.connect(owner).setPublisher(newPublisher.address))
      .to.emit(anchor, "PublisherChanged")
      .withArgs(publisher.address, newPublisher.address);
    await expect(anchor.connect(publisher).anchor(1, hashOf("x"))).to.be.revertedWith("Only the publisher can anchor");
    await expect(anchor.connect(newPublisher).anchor(1, hashOf("x"))).to.not.be.reverted;
  });

  it("only lets the owner change the publisher, and never to the zero address", async function () {
    const { anchor, owner, publisher, stranger } = await loadFixture(deployFixture);
    await expect(anchor.connect(publisher).setPublisher(stranger.address)).to.be.revertedWithCustomError(anchor, "OwnableUnauthorizedAccount");
    await expect(anchor.connect(owner).setPublisher(ethers.ZeroAddress)).to.be.revertedWith("Invalid publisher");
  });
});

const test = require("node:test");
const assert = require("node:assert/strict");
const { secp256k1 } = require("ethereum-cryptography/secp256k1");
const { toHex } = require("ethereum-cryptography/utils");
const { getTransactionHash, verifyTransaction } = require("./index");

const privateKey = "0000000000000000000000000000000000000000000000000000000000000001";
const anotherPrivateKey =
  "0000000000000000000000000000000000000000000000000000000000000002";
const sender = toHex(secp256k1.getPublicKey(privateKey));
const anotherSender = toHex(secp256k1.getPublicKey(anotherPrivateKey));

function createSignedTransaction() {
  const transaction = {
    sender,
    amount: 10,
    recipient: "recipient-public-key",
  };
  const signature = secp256k1.sign(
    getTransactionHash(transaction),
    privateKey
  );

  return { ...transaction, hexSign: signature.toCompactHex() };
}

test("accepts an unchanged transaction", () => {
  assert.equal(verifyTransaction(createSignedTransaction()), true);
});

test("rejects a changed sender", () => {
  const transaction = createSignedTransaction();
  transaction.sender = anotherSender;
  assert.equal(verifyTransaction(transaction), false);
});

test("rejects a changed amount", () => {
  const transaction = createSignedTransaction();
  transaction.amount = 11;
  assert.equal(verifyTransaction(transaction), false);
});

test("rejects a changed recipient", () => {
  const transaction = createSignedTransaction();
  transaction.recipient = "another-recipient";
  assert.equal(verifyTransaction(transaction), false);
});

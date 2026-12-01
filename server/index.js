const express = require("express");
const app = express();
const cors = require("cors");
const { keccak256 } = require("ethereum-cryptography/keccak.js");
const { secp256k1 } = require("ethereum-cryptography/secp256k1");
const { utf8ToBytes } = require("ethereum-cryptography/utils");
const port = 3042;

app.use(cors());
app.use(express.json());

const balances = {
  "020bea586e79101626752576f5b297d4de88c87e7f93faa8b23e862c0b5cf488e3": 100,
  "02e2bfdb015b714ab157f93a1446e4d41ea96db07de7c140810b7de8687bb97948": 50,
  "02002f66bc3af9c5e85a630b9c6ed33d389087a03669335e8f6ab29d2221299193": 75,
};

app.get("/balance/:address", (req, res) => {
  const { address } = req.params;
  const balance = balances[address] || 0;
  res.send({ balance });
});

app.post("/send", (req, res) => {
  const transaction = req.body;
  const { sender, recipient, amount, hexSign } = transaction;

  if (
    !sender ||
    !recipient ||
    !hexSign ||
    !Number.isInteger(amount) ||
    amount <= 0
  ) {
    return res.status(400).send({ message: "Invalid transaction!" });
  }

  if (!verifyTransaction(transaction)) {
    return res.status(400).send({ message: "Not signed!" });
  }

  setInitialBalance(sender);
  setInitialBalance(recipient);

  if (balances[sender] < amount) {
    return res.status(400).send({ message: "Not enough funds!" });
  } else {
    balances[sender] -= amount;
    balances[recipient] += amount;
    return res.send({ balance: balances[sender] });
  }
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Listening on port ${port}!`);
  });
}

function setInitialBalance(address) {
  if (balances[address] === undefined) {
    balances[address] = 0;
  }
}

function getTransactionHash({ sender, amount, recipient }) {
  const transaction = JSON.stringify({ sender, amount, recipient });
  return keccak256(utf8ToBytes(transaction));
}

function verifyTransaction(transaction) {
  try {
    const transactionHash = getTransactionHash(transaction);
    return secp256k1.verify(
      transaction.hexSign,
      transactionHash,
      transaction.sender
    );
  } catch {
    return false;
  }
}

module.exports = { app, balances, getTransactionHash, verifyTransaction };

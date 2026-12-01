import { useState } from "react";
import server from "./server";
import { keccak256 } from "ethereum-cryptography/keccak.js";
import * as secp from "ethereum-cryptography/secp256k1";
import { utf8ToBytes } from "ethereum-cryptography/utils";

function Transfer({ address, privateKey, setBalance }) {
  const [sendAmount, setSendAmount] = useState("");
  const [recipient, setRecipient] = useState("");

  const setValue = (setter) => (evt) => setter(evt.target.value);

  async function transfer(evt) {
    evt.preventDefault();

    try {
      const amount = Number.parseInt(sendAmount, 10);
      const recipientAddress = recipient.trim();

      if (!privateKey || !address || !recipientAddress) {
        throw new Error("Fill in the private key, amount and recipient");
      }

      if (!Number.isInteger(amount) || amount <= 0) {
        throw new Error("Amount must be a positive integer");
      }

      const transaction = {
        sender: address,
        amount,
        recipient: recipientAddress,
      };
      const transactionHash = keccak256(
        utf8ToBytes(JSON.stringify(transaction))
      );
      const signature = secp.secp256k1.sign(transactionHash, privateKey);

      const {
        data: { balance },
      } = await server.post("send", {
        ...transaction,
        hexSign: signature.toCompactHex(),
      });
      setBalance(balance);
      setSendAmount("");
    } catch (ex) {
      alert(ex.response?.data?.message || ex.message || "Transaction failed");
    }
  }

  return (
    <form className="container transfer" onSubmit={transfer}>
      <h1>Send Transaction</h1>

      <label>
        Send Amount
        <input
          placeholder="1, 2, 3..."
          value={sendAmount}
          onChange={setValue(setSendAmount)}
        ></input>
      </label>

      <label>
        Recipient
        <input
          placeholder="Paste the recipient public key"
          value={recipient}
          onChange={setValue(setRecipient)}
        ></input>
      </label>

      <input type="submit" className="button" value="Transfer" />
    </form>
  );
}

export default Transfer;

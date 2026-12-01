import server from "./server";
import * as secp from "ethereum-cryptography/secp256k1";
import { toHex } from "ethereum-cryptography/utils";

function Wallet({
  setAddress,
  balance,
  setBalance,
  privateKey,
  setPrivateKey,
}) {
  async function onChange(evt) {
    const nextPrivateKey = evt.target.value.trim();
    setPrivateKey(nextPrivateKey);

    if (!nextPrivateKey) {
      setAddress("");
      setBalance(0);
      return;
    }

    try {
      const address = toHex(secp.secp256k1.getPublicKey(nextPrivateKey));
      setAddress(address);

      const {
        data: { balance },
      } = await server.get(`balance/${address}`);
      setBalance(balance);
    } catch {
      setAddress("");
      setBalance(0);
    }
  }

  return (
    <div className="container wallet">
      <h1>Your Wallet</h1>

      <label>
        Private Key
        <input
          placeholder="Type your private key"
          value={privateKey}
          onChange={onChange}
          autoComplete="off"
        ></input>
      </label>

      <div className="balance">Balance: {balance}</div>
    </div>
  );
}

export default Wallet;

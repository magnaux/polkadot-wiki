import { ApiPromise, WsProvider } from "@polkadot/api";

const endpointByNetwork = {
  polkadot: "wss://rpc.polkadot.io",
  kusama: "wss://kusama-rpc.polkadot.io/",
  statemine: "wss://kusama-asset-hub-rpc.polkadot.io/",
  statemint: "wss://polkadot-asset-hub-rpc.polkadot.io",
  "kusama-people": "wss://kusama-people-rpc.polkadot.io",
};

const apiPromises = new Map();

export function getRpcEndpoint(network) {
  return endpointByNetwork[network];
}

export function getApi(network) {
  const endpoint = getRpcEndpoint(network);
  if (!endpoint) {
    return Promise.resolve(undefined);
  }

  if (!apiPromises.has(network)) {
    const provider = new WsProvider(endpoint);
    const apiPromise = ApiPromise.create({ provider }).catch((error) => {
      apiPromises.delete(network);
      throw error;
    });
    apiPromises.set(network, apiPromise);
  }

  return apiPromises.get(network);
}

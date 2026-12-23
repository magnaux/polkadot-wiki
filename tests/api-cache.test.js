import { ApiPromise, WsProvider } from "@polkadot/api";
import { getApi, getRpcEndpoint } from "../components/utilities/api";

jest.mock("@polkadot/api", () => ({
  WsProvider: jest.fn().mockImplementation((endpoint) => ({ endpoint })),
  ApiPromise: {
    create: jest.fn(),
  },
}));

beforeEach(() => {
  jest.clearAllMocks();
  ApiPromise.create.mockResolvedValue({ isApi: true });
});

test("maps supported networks to their RPC endpoints", () => {
  expect(getRpcEndpoint("polkadot")).toBe("wss://rpc.polkadot.io");
  expect(getRpcEndpoint("kusama")).toBe("wss://kusama-rpc.polkadot.io/");
  expect(getRpcEndpoint("unknown")).toBeUndefined();
});

test("reuses one API promise for repeated requests on the same network", async () => {
  const first = getApi("polkadot");
  const second = getApi("polkadot");

  expect(second).toBe(first);
  await expect(first).resolves.toEqual({ isApi: true });
  expect(WsProvider).toHaveBeenCalledTimes(1);
  expect(ApiPromise.create).toHaveBeenCalledTimes(1);
});

test("clears a failed API promise so a later request can retry", async () => {
  ApiPromise.create
    .mockRejectedValueOnce(new Error("connection failed"))
    .mockResolvedValueOnce({ isApi: true });

  await expect(getApi("kusama")).rejects.toThrow("connection failed");
  await expect(getApi("kusama")).resolves.toEqual({ isApi: true });
  expect(WsProvider).toHaveBeenCalledTimes(2);
  expect(ApiPromise.create).toHaveBeenCalledTimes(2);
});

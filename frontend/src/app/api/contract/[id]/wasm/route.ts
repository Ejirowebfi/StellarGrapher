import { NextResponse } from "next/server";
import { getContractInfo, getContractWasm, getContractWasmInfo, isRpcUnreachableError } from "@/lib/soroban";
import { rateLimitRequest } from "@/lib/rate-limit";
import { isValidContractId } from "@/lib/route-params";
import { apiError } from "@/lib/api-error";
import { apiRoute, methodNotAllowed } from "@/lib/api-route";

export const dynamic = "force-dynamic";

interface Params { params: { id: string } }

/**
 * Download a contract's raw WASM bytecode. `?format=json` returns its size and
 * parsed spec instead.
 */
export const GET = apiRoute(async (req: Request, { params }: Params) => {
  const limited = rateLimitRequest(req, { scope: "contract-wasm" });
  if (limited) return limited;

  if (!isValidContractId(params.id)) {
    return apiError(400, "INVALID_PARAMETER", "Invalid contract ID format");
  }

  let info: Awaited<ReturnType<typeof getContractInfo>>;
  try {
    info = await getContractInfo(params.id);
  } catch (err) {
    if (isRpcUnreachableError(err)) {
      return apiError(502, "RPC_UNREACHABLE", "RPC unreachable");
    }
    throw err;
  }

  if (!info) {
    return apiError(404, "CONTRACT_NOT_FOUND", "Contract not found or unreachable");
  }
  if (info.executable !== "wasm") {
    return apiError(400, "NOT_A_WASM_CONTRACT", "This contract has no WASM — it's a Stellar Asset Contract");
  }

  if (new URL(req.url).searchParams.get("format") === "json") {
    const parsed = await getContractWasmInfo(params.id);
    if (!parsed) return apiError(502, "UPSTREAM_ERROR", "Could not fetch WASM bytecode");
    return NextResponse.json(parsed);
  }

  let wasm: Buffer;
  try {
    wasm = await getContractWasm(params.id);
  } catch (err) {
    console.warn("[api] could not fetch WASM bytecode", err);
    return apiError(502, "UPSTREAM_ERROR", "Could not fetch WASM bytecode");
  }

  return new NextResponse(new Uint8Array(wasm), {
    headers: {
      "Content-Type": "application/wasm",
      "Content-Disposition": `attachment; filename="${params.id}.wasm"`,
    },
  });
});

export const { POST, PUT, PATCH, DELETE } = {
  POST: methodNotAllowed("GET, OPTIONS"),
  PUT: methodNotAllowed("GET, OPTIONS"),
  PATCH: methodNotAllowed("GET, OPTIONS"),
  DELETE: methodNotAllowed("GET, OPTIONS"),
};

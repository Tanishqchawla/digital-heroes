
import {
  listProofs,
  createNewProof,
} from "@/controllers/proofController";

export async function GET(request) {
  return listProofs(request);
}

export async function POST(request) {
  return createNewProof(request);
}

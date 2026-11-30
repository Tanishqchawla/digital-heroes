
import {
  listProductionJobs,
  createNewProductionJob,
} from "@/controllers/productionController";

export async function GET(request) {
  return listProductionJobs(request);
}

export async function POST(request) {
  return createNewProductionJob(request);
}

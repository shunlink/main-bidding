import { jsonError, jsonOk } from "@/lib/api/json-route";
import {
  listAuctionCurationCandidates,
  type CurationCandidateSort,
} from "@/lib/auction/admin-service";
import { requireAdminAccess } from "@/lib/authorization/platform-operator";

const SORT_VALUES: CurationCandidateSort[] = [
  "lowest_bid",
  "latest_bid",
  "name_asc",
];

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdminAccess(request);
    const { id } = await context.params;
    const url = new URL(request.url);
    const q = url.searchParams.get("q") ?? undefined;
    const sortParam = url.searchParams.get("sort");
    const sort =
      sortParam && SORT_VALUES.includes(sortParam as CurationCandidateSort)
        ? (sortParam as CurationCandidateSort)
        : undefined;
    const result = await listAuctionCurationCandidates(id, { q, sort });
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}

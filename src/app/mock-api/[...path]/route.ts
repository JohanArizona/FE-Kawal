import { galat, handleMock } from "@/mocks/router";

/** Hanya aktif saat API_MOCK=1. Di luar itu rute ini membalas 404. */
async function handle(req: Request) {
  if (process.env.API_MOCK !== "1") return galat(404, "TIDAK_DITEMUKAN", "Mode mock tidak aktif.");
  return handleMock(req);
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };

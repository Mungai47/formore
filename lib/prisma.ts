import "server-only";

import service from "../service.mts";

export function getDb() {
  return service.load().db.client;
}

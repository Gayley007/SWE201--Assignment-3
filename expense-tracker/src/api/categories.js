// Categories are the secondary entity. We only need to read them in this app
// (the seeded list in db.json is enough), but having a fetch function keeps
// the architecture consistent and makes adding category management later trivial.

import { apiClient } from "./client";

export function fetchCategories() {
  return apiClient.get("/categories");
}

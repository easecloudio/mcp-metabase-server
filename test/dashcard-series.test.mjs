import { test } from "node:test";
import assert from "node:assert/strict";

import { DashboardToolHandlers } from "../build/handlers/dashboard-tools.js";

// Stub client for a Metabase that only accepts the bulk PUT: dashcard 10 is a
// combined chart (card 1 plus series cards 2 and 3), dashcard 11 a plain one.
function bulkPutClient() {
  const puts = [];
  return {
    puts,
    async getDashboard() {
      const position = { row: 0, col: 0, size_x: 6, size_y: 4 };
      return {
        id: 5,
        tabs: [],
        dashcards: [
          { id: 10, card_id: 1, ...position, series: [{ id: 2, name: "b" }, { id: 3, name: "c" }] },
          { id: 11, card_id: 4, ...position, row: 4, series: [] },
        ],
      };
    },
    async apiCall(method, endpoint, data) {
      if (method === "PUT" && endpoint === "/api/dashboard/5/cards") {
        puts.push(data);
        return data;
      }
      throw new Error("404");
    },
  };
}

const edits = {
  add_card_to_dashboard: { card_id: 9 },
  remove_card_from_dashboard: { dashcard_id: 11 },
  update_dashboard_card: { dashcard_id: 11, row: 8 },
  update_dashcard: { dashcard_id: 11, row: 8 },
  update_dashboard: { tabs: [{ id: -1, name: "New" }] },
};

for (const [tool, args] of Object.entries(edits)) {
  test(`${tool} sends the series of a combined chart as objects with an id`, async () => {
    const client = bulkPutClient();
    await new DashboardToolHandlers(client).handleTool(tool, { dashboard_id: 5, ...args });
    assert.equal(client.puts.length, 1);
    const combined = client.puts[0].cards.find((c) => c.id === 10);
    assert.deepEqual(combined.series, [{ id: 2 }, { id: 3 }]);
  });
}

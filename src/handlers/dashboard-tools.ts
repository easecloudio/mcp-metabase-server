/**
 * Dashboard-related tool handlers
 */

import { MetabaseClient } from "../client/metabase-client.js";
import { ErrorCode, McpError } from "../types/errors.js";
import { TaggedTool } from "../types/tool-metadata.js";

export class DashboardToolHandlers {
  constructor(private client: MetabaseClient) {}

  getToolSchemas(): TaggedTool[] {
    return [
      {
        name: "list_dashboards",
        description: "List all dashboards in Metabase",
        metadata: { mode: ["essential", "read", "write", "all"], tags: ["dashboard"] },
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "create_dashboard",
        description: "Create a new Metabase dashboard",
        metadata: { mode: ["write", "all"], tags: ["dashboard"] },
        inputSchema: {
          type: "object",
          properties: {
            name: { type: "string", description: "Name of the dashboard" },
            description: {
              type: "string",
              description: "Optional description for the dashboard",
            },
            parameters: {
              type: "array",
              description: "Optional parameters for the dashboard",
              items: { type: "object" },
            },
            collection_id: {
              type: "number",
              description:
                "Optional ID of the collection to save the dashboard in",
            },
          },
          required: ["name"],
        },
      },
      {
        name: "update_dashboard",
        description: "Update an existing Metabase dashboard",
        metadata: { mode: ["write", "all"], tags: ["dashboard"] },
        inputSchema: {
          type: "object",
          properties: {
            dashboard_id: {
              type: "number",
              description: "ID of the dashboard to update",
            },
            name: { type: "string", description: "New name for the dashboard" },
            description: {
              type: "string",
              description: "New description for the dashboard",
            },
            parameters: {
              type: "array",
              description: "New parameters for the dashboard",
              items: { type: "object" },
            },
            collection_id: { type: "number", description: "New collection ID" },
            archived: {
              type: "boolean",
              description: "Set to true to archive the dashboard",
            },
            tabs: {
              type: "array",
              description:
                "Dashboard tabs. Array of { id, name, position } objects. For new tabs use negative id (-1, -2, ...). Server assigns real ids on save. When this field is provided, routed via PUT /api/dashboard/:id/cards bulk endpoint to preserve existing cards.",
              items: { type: "object" },
            },
          },
          required: ["dashboard_id"],
        },
      },
      {
        name: "delete_dashboard",
        description: "Delete a Metabase dashboard",
        metadata: { mode: ["write", "all"], tags: ["dashboard"] },
        inputSchema: {
          type: "object",
          properties: {
            dashboard_id: {
              type: "number",
              description: "ID of the dashboard to delete",
            },
            hard_delete: {
              type: "boolean",
              description:
                "Set to true for hard delete, false (default) for archive",
              default: false,
            },
          },
          required: ["dashboard_id"],
        },
      },
      {
        name: "get_dashboard_cards",
        description: "Get all cards in a dashboard",
        metadata: { mode: ["essential", "read", "write", "all"], tags: ["dashboard"] },
        inputSchema: {
          type: "object",
          properties: {
            dashboard_id: {
              type: "number",
              description: "ID of the dashboard",
            },
          },
          required: ["dashboard_id"],
        },
      },
      {
        name: "add_card_to_dashboard",
        description: "Add a card to a dashboard with positioning",
        metadata: { mode: ["write", "all"], tags: ["dashboard"] },
        inputSchema: {
          type: "object",
          properties: {
            dashboard_id: {
              type: "number",
              description: "ID of the dashboard",
            },
            card_id: {
              type: "number",
              description: "ID of the card to add",
            },
            row: {
              type: "number",
              description: "Row position (0-based)",
              default: 0,
            },
            col: {
              type: "number",
              description: "Column position (0-based)",
              default: 0,
            },
            size_x: {
              type: "number",
              description: "Width in grid units",
              default: 4,
            },
            size_y: {
              type: "number",
              description: "Height in grid units",
              default: 4,
            },
            parameter_mappings: {
              type: "array",
              description: "Parameter mappings between dashboard and card",
              items: { type: "object" },
            },
            visualization_settings: {
              type: "object",
              description: "Visualization settings for the card on this dashboard",
            },
            dashboard_tab_id: {
              type: "number",
              description:
                "ID of the dashboard tab to place this card on. Omit for dashboards without tabs.",
            },
          },
          required: ["dashboard_id", "card_id"],
        },
      },
      {
        name: "remove_card_from_dashboard",
        description: "Remove a card from a dashboard",
        metadata: { mode: ["write", "all"], tags: ["dashboard"] },
        inputSchema: {
          type: "object",
          properties: {
            dashboard_id: {
              type: "number",
              description: "ID of the dashboard",
            },
            dashcard_id: {
              type: "number",
              description: "ID of the dashboard card (not the card itself)",
            },
          },
          required: ["dashboard_id", "dashcard_id"],
        },
      },
      {
        name: "update_dashboard_card",
        description: "Update card position, size, and settings on a dashboard",
        metadata: { mode: ["write", "all"], tags: ["dashboard"] },
        inputSchema: {
          type: "object",
          properties: {
            dashboard_id: {
              type: "number",
              description: "ID of the dashboard",
            },
            dashcard_id: {
              type: "number",
              description: "ID of the dashboard card",
            },
            row: {
              type: "number",
              description: "New row position",
            },
            col: {
              type: "number",
              description: "New column position",
            },
            size_x: {
              type: "number",
              description: "New width in grid units",
            },
            size_y: {
              type: "number",
              description: "New height in grid units",
            },
            parameter_mappings: {
              type: "array",
              description: "Updated parameter mappings",
              items: { type: "object" },
            },
            visualization_settings: {
              type: "object",
              description: "Updated visualization settings",
            },
            dashboard_tab_id: {
              type: "number",
              description:
                "Move this card to the specified dashboard tab. Omit to leave tab unchanged.",
            },
          },
          required: ["dashboard_id", "dashcard_id"],
        },
      },
      {
        name: "create_dashboard_public_link",
        description: "Create a public sharing link for a dashboard. Returns the UUID for the public URL.",
        metadata: { mode: ["write", "all"], tags: ["dashboard", "sharing"] },
        inputSchema: {
          type: "object",
          properties: {
            dashboard_id: { type: "number", description: "ID of the dashboard to share" },
          },
          required: ["dashboard_id"],
        },
      },
      {
        name: "delete_dashboard_public_link",
        description: "Remove the public sharing link for a dashboard",
        metadata: { mode: ["write", "all"], tags: ["dashboard", "sharing"] },
        inputSchema: {
          type: "object",
          properties: {
            dashboard_id: { type: "number", description: "ID of the dashboard" },
          },
          required: ["dashboard_id"],
        },
      },
      {
        name: "list_public_dashboards",
        description: "List all dashboards that have public sharing links enabled",
        metadata: { mode: ["read", "write", "all"], tags: ["dashboard", "sharing"] },
        inputSchema: { type: "object", properties: {} },
      },
      {
        name: "list_embeddable_dashboards",
        description: "List all dashboards that are set up for embedding",
        metadata: { mode: ["read", "write", "all"], tags: ["dashboard", "sharing"] },
        inputSchema: { type: "object", properties: {} },
      },
      {
        name: "copy_dashboard",
        description: "Duplicate a dashboard with all its cards",
        metadata: { mode: ["write", "all"], tags: ["dashboard"] },
        inputSchema: {
          type: "object",
          properties: {
            dashboard_id: { type: "number", description: "ID of the dashboard to copy" },
            name: { type: "string", description: "Name for the copy" },
            collection_id: { type: "number", description: "Collection to place the copy in" },
            is_deep_copy: {
              type: "boolean",
              description: "Copy underlying cards too (default: false = shallow copy)",
              default: false,
            },
          },
          required: ["dashboard_id"],
        },
      },
      {
        name: "get_dashboard_revisions",
        description: "Get revision history for a dashboard (audit trail)",
        metadata: { mode: ["read", "write", "all"], tags: ["dashboard"] },
        inputSchema: {
          type: "object",
          properties: {
            dashboard_id: { type: "number", description: "ID of the dashboard" },
          },
          required: ["dashboard_id"],
        },
      },
      {
        name: "revert_dashboard",
        description: "Revert a dashboard to a previous revision",
        metadata: { mode: ["write", "all"], tags: ["dashboard"] },
        inputSchema: {
          type: "object",
          properties: {
            dashboard_id: { type: "number", description: "ID of the dashboard" },
            revision_id: { type: "number", description: "ID of the revision to revert to" },
          },
          required: ["dashboard_id", "revision_id"],
        },
      },
      {
        name: "get_dashboard_related",
        description: "Get related content suggestions for a dashboard",
        metadata: { mode: ["read", "write", "all"], tags: ["dashboard"] },
        inputSchema: {
          type: "object",
          properties: {
            dashboard_id: { type: "number", description: "ID of the dashboard" },
          },
          required: ["dashboard_id"],
        },
      },
      {
        name: "get_dashboard",
        description: "Get a specific dashboard by ID with full details",
        metadata: { mode: ["essential", "read", "write", "all"], tags: ["dashboard"] },
        inputSchema: {
          type: "object",
          properties: {
            dashboard_id: { type: "number", description: "ID of the dashboard" },
          },
          required: ["dashboard_id"],
        },
      },
      {
        name: "search_dashboards",
        description: "Search dashboards by name or description",
        metadata: { mode: ["essential", "read", "write", "all"], tags: ["dashboard"] },
        inputSchema: {
          type: "object",
          properties: {
            query: { type: "string", description: "Search query string" },
          },
          required: ["query"],
        },
      },
      {
        name: "execute_dashboard_card",
        description: "Execute a specific card on a dashboard and return results",
        metadata: { mode: ["essential", "read", "write", "all"], tags: ["dashboard"] },
        inputSchema: {
          type: "object",
          properties: {
            dashboard_id: { type: "number", description: "ID of the dashboard" },
            dashcard_id: { type: "number", description: "ID of the dashcard" },
            card_id: { type: "number", description: "ID of the card" },
            parameters: {
              type: "array",
              description: "Optional parameters to pass to the query",
              items: { type: "object" },
              default: [],
            },
          },
          required: ["dashboard_id", "dashcard_id", "card_id"],
        },
      },
      {
        name: "favorite_dashboard",
        description: "Mark a dashboard as a favourite",
        metadata: { mode: ["write", "all"], tags: ["dashboard"] },
        inputSchema: {
          type: "object",
          properties: {
            dashboard_id: { type: "number", description: "ID of the dashboard" },
          },
          required: ["dashboard_id"],
        },
      },
      {
        name: "unfavorite_dashboard",
        description: "Remove a dashboard from favourites",
        metadata: { mode: ["write", "all"], tags: ["dashboard"] },
        inputSchema: {
          type: "object",
          properties: {
            dashboard_id: { type: "number", description: "ID of the dashboard" },
          },
          required: ["dashboard_id"],
        },
      },
      {
        name: "add_text_block",
        description: "Add a text or heading block to a dashboard",
        metadata: { mode: ["write", "all"], tags: ["dashboard"] },
        inputSchema: {
          type: "object",
          properties: {
            dashboard_id: { type: "number", description: "ID of the dashboard" },
            text: { type: "string", description: "Text content for the block" },
            visualization_settings: {
              type: "object",
              description: "Additional visualization settings (e.g. { \"text.align_horizontal\": \"left\" })",
            },
            row: { type: "number", description: "Row position (0-based)", default: 0 },
            col: { type: "number", description: "Column position (0-based)", default: 0 },
            size_x: { type: "number", description: "Width in grid units", default: 4 },
            size_y: { type: "number", description: "Height in grid units", default: 2 },
          },
          required: ["dashboard_id", "text"],
        },
      },
      {
        name: "update_dashcard",
        description: "Update a specific dashcard's position, size, or settings",
        metadata: { mode: ["write", "all"], tags: ["dashboard"] },
        inputSchema: {
          type: "object",
          properties: {
            dashboard_id: { type: "number", description: "ID of the dashboard" },
            dashcard_id: { type: "number", description: "ID of the dashcard to update" },
            row: { type: "number", description: "New row position" },
            col: { type: "number", description: "New column position" },
            size_x: { type: "number", description: "New width in grid units" },
            size_y: { type: "number", description: "New height in grid units" },
            visualization_settings: {
              type: "object",
              description: "Updated visualization settings",
            },
            parameter_mappings: {
              type: "array",
              description: "Updated parameter mappings",
              items: { type: "object" },
            },
          },
          required: ["dashboard_id", "dashcard_id"],
        },
      },
      {
        name: "update_dashboard_cards",
        description: "Bulk-replace all cards on a dashboard. WARNING: replaces the entire card layout.",
        metadata: { mode: ["write", "all"], tags: ["dashboard"] },
        inputSchema: {
          type: "object",
          properties: {
            dashboard_id: { type: "number", description: "ID of the dashboard" },
            cards: {
              type: "array",
              description: "Array of dashcard objects to replace the current layout",
              items: { type: "object" },
            },
          },
          required: ["dashboard_id", "cards"],
        },
      },
      {
        name: "save_dashboard",
        description: "Save a complete dashboard object including nested cards and settings",
        metadata: { mode: ["write", "all"], tags: ["dashboard"] },
        inputSchema: {
          type: "object",
          properties: {
            dashboard_id: { type: "number", description: "ID of the dashboard to save" },
            dashboard: {
              type: "object",
              description: "The full dashboard object to save",
            },
          },
          required: ["dashboard_id", "dashboard"],
        },
      },
      {
        name: "save_dashboard_to_collection",
        description: "Move a dashboard into a specific collection",
        metadata: { mode: ["write", "all"], tags: ["dashboard"] },
        inputSchema: {
          type: "object",
          properties: {
            dashboard_id: { type: "number", description: "ID of the dashboard" },
            collection_id: {
              type: ["number", "null"],
              description: "ID of the target collection, or null for root collection",
            },
          },
          required: ["dashboard_id", "collection_id"],
        },
      },
      {
        name: "get_dashboard_queries",
        description: "Extract all card queries from a dashboard with their resolved database IDs and SQL. Useful for auditing what data a dashboard queries.",
        metadata: { mode: ["read", "write", "all"], tags: ["dashboard"] },
        inputSchema: {
          type: "object",
          properties: {
            dashboard_id: { type: "number", description: "ID of the dashboard" },
          },
          required: ["dashboard_id"],
        },
      },
    ];
  }

  /**
   * Project an existing dashcard to the minimal schema the
   * `PUT /api/dashboard/:id/cards` endpoint accepts.
   *
   * GET responses include many derived fields (nested `card`, timestamps,
   * `inline_parameters`, etc.) that the PUT handler rejects as "Invalid
   * Request." Passing them through triggers a generic 400 with no body,
   * which in previous versions of this code silently fell through and
   * wiped the dashboard via the `cards: nil` cascade.
   */
  private toDashcardPayload(card: any, overrides: Record<string, any> = {}): any {
    const merged = { ...card, ...overrides };
    const out: any = {
      id: merged.id,
      card_id: merged.card_id ?? null,
      row: merged.row,
      col: merged.col,
      size_x: merged.size_x,
      size_y: merged.size_y,
      parameter_mappings: merged.parameter_mappings ?? [],
      visualization_settings: merged.visualization_settings ?? {},
      // The PUT schema wants series as `[{ id }]`; bare ids are rejected with a 400.
      series: Array.isArray(merged.series)
        ? merged.series.map((s: any) => (typeof s === "number" ? s : s?.id))
            .filter((v: any) => typeof v === "number")
            .map((id: number) => ({ id }))
        : [],
    };
    if (merged.dashboard_tab_id !== undefined && merged.dashboard_tab_id !== null) {
      out.dashboard_tab_id = merged.dashboard_tab_id;
    }
    return out;
  }

  async handleTool(name: string, args: any): Promise<any> {
    switch (name) {
      case "list_dashboards":
        return await this.listDashboards();

      case "create_dashboard":
        return await this.createDashboard(args);

      case "update_dashboard":
        return await this.updateDashboard(args);

      case "delete_dashboard":
        return await this.deleteDashboard(args);

      case "get_dashboard_cards":
        return await this.getDashboardCards(args);

      case "add_card_to_dashboard":
        return await this.addCardToDashboard(args);

      case "remove_card_from_dashboard":
        return await this.removeCardFromDashboard(args);

      case "update_dashboard_card":
        return await this.updateDashboardCard(args);

      case "create_dashboard_public_link":
        return await this.createPublicLink(args);
      case "delete_dashboard_public_link":
        return await this.deletePublicLink(args);
      case "list_public_dashboards":
        return await this.listPublicDashboards();
      case "list_embeddable_dashboards":
        return await this.listEmbeddableDashboards();
      case "copy_dashboard":
        return await this.copyDashboard(args);
      case "get_dashboard_revisions":
        return await this.getDashboardRevisions(args);
      case "revert_dashboard":
        return await this.revertDashboard(args);
      case "get_dashboard_related":
        return await this.getDashboardRelated(args);

      case "get_dashboard":
        return await this.getDashboard(args);

      case "search_dashboards":
        return await this.searchDashboards(args);

      case "execute_dashboard_card":
        return await this.executeDashboardCard(args);

      case "favorite_dashboard":
        return await this.favoriteDashboard(args);

      case "unfavorite_dashboard":
        return await this.unfavoriteDashboard(args);

      case "add_text_block":
        return await this.addTextBlock(args);

      case "update_dashcard":
        return await this.updateDashcard(args);

      case "update_dashboard_cards":
        return await this.updateDashboardCards(args);

      case "save_dashboard":
        return await this.saveDashboard(args);

      case "save_dashboard_to_collection":
        return await this.saveDashboardToCollection(args);

      case "get_dashboard_queries":
        return await this.getDashboardQueries(args);

      default:
        throw new McpError(
          ErrorCode.MethodNotFound,
          `Unknown dashboard tool: ${name}`
        );
    }
  }

  private async listDashboards(): Promise<any> {
    const dashboards = await this.client.getDashboards();
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(dashboards, null, 2),
        },
      ],
    };
  }

  private async createDashboard(args: any): Promise<any> {
    const { name, description, parameters, collection_id } = args;

    if (!name) {
      throw new McpError(
        ErrorCode.InvalidParams,
        "Missing required field: name"
      );
    }

    const dashboardData: any = { name };
    if (description !== undefined) dashboardData.description = description;
    if (parameters !== undefined) dashboardData.parameters = parameters;
    if (collection_id !== undefined)
      dashboardData.collection_id = collection_id;

    const dashboard = await this.client.createDashboard(dashboardData);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(dashboard, null, 2),
        },
      ],
    };
  }

  private async updateDashboard(args: any): Promise<any> {
    const { dashboard_id, tabs, ...updateFields } = args;

    if (!dashboard_id) {
      throw new McpError(ErrorCode.InvalidParams, "Dashboard ID is required");
    }

    if (Object.keys(updateFields).length === 0 && tabs === undefined) {
      throw new McpError(
        ErrorCode.InvalidParams,
        "No fields provided for update"
      );
    }

    let dashboard: any;

    // Metadata fields (name/description/collection_id/parameters/archived)
    // go through PUT /api/dashboard/:id as usual.
    if (Object.keys(updateFields).length > 0) {
      dashboard = await this.client.updateDashboard(dashboard_id, updateFields);
    }

    // `tabs` is not accepted by PUT /api/dashboard/:id. It must go through
    // the bulk PUT /api/dashboard/:id/cards endpoint which takes
    // `{ cards: [...], tabs: [...] }`. Preserve existing cards.
    if (tabs !== undefined) {
      const current = await this.client.getDashboard(dashboard_id);
      const existingCards = (current.dashcards || []).map((c: any) =>
        this.toDashcardPayload(c)
      );
      dashboard = await this.client.apiCall(
        "PUT",
        `/api/dashboard/${dashboard_id}/cards`,
        { cards: existingCards, tabs }
      );
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(dashboard, null, 2),
        },
      ],
    };
  }

  private async deleteDashboard(args: any): Promise<any> {
    const { dashboard_id, hard_delete = false } = args;

    if (!dashboard_id) {
      throw new McpError(ErrorCode.InvalidParams, "Dashboard ID is required");
    }

    await this.client.deleteDashboard(dashboard_id, hard_delete);

    return {
      content: [
        {
          type: "text",
          text: hard_delete
            ? `Dashboard ${dashboard_id} permanently deleted.`
            : `Dashboard ${dashboard_id} archived.`,
        },
      ],
    };
  }

  private async getDashboardCards(args: any): Promise<any> {
    const { dashboard_id } = args;

    if (!dashboard_id) {
      throw new McpError(ErrorCode.InvalidParams, "Dashboard ID is required");
    }

    const dashboard = await this.client.getDashboard(dashboard_id);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(dashboard.dashcards || [], null, 2),
        },
      ],
    };
  }

  private async addCardToDashboard(args: any): Promise<any> {
    const {
      dashboard_id,
      card_id,
      row = 0,
      col = 0,
      size_x = 4,
      size_y = 4,
      parameter_mappings = [],
      visualization_settings = {},
      dashboard_tab_id,
    } = args;

    if (!dashboard_id || !card_id) {
      throw new McpError(
        ErrorCode.InvalidParams,
        "Dashboard ID and Card ID are required"
      );
    }

    // Try different API approaches based on Metabase version
    let result;

    try {
      // Approach 1: Direct POST to dashboard cards (works in some versions)
      const dashcardData: any = {
        cardId: card_id,
        row,
        col,
        sizeX: size_x,
        sizeY: size_y,
        parameter_mappings,
        visualization_settings,
      };
      if (dashboard_tab_id !== undefined)
        dashcardData.dashboard_tab_id = dashboard_tab_id;

      result = await this.client.apiCall(
        "POST",
        `/api/dashboard/${dashboard_id}/cards`,
        dashcardData
      );
    } catch (error) {
      // Approach 2: Use PUT to update entire dashboard cards array.
      // Metabase 0.50+ rejects a POST to /cards (404) and only accepts the
      // PUT /cards bulk endpoint with body `{cards: [...], tabs: [...]}`.
      // New cards are signalled with a negative id.
      try {
        const dashboard = await this.client.getDashboard(dashboard_id);

        const existing = (dashboard.dashcards || []).map((c: any) =>
          this.toDashcardPayload(c)
        );
        const newCard = this.toDashcardPayload({
          id: -1,
          card_id,
          row,
          col,
          size_x,
          size_y,
          parameter_mappings,
          visualization_settings,
          dashboard_tab_id,
        });

        result = await this.client.apiCall(
          "PUT",
          `/api/dashboard/${dashboard_id}/cards`,
          { cards: [...existing, newCard], tabs: dashboard.tabs || [] }
        );
      } catch (putError) {
        // Approach 3: Try alternative endpoint structure (legacy fallback)
        const alternativeData: any = {
          card_id,
          row,
          col,
          size_x,
          size_y,
          parameter_mappings,
          visualization_settings,
        };
        if (dashboard_tab_id !== undefined)
          alternativeData.dashboard_tab_id = dashboard_tab_id;

        result = await this.client.apiCall(
          "POST",
          `/api/dashboard/${dashboard_id}/dashcard`,
          alternativeData
        );
      }
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  }

  private async removeCardFromDashboard(args: any): Promise<any> {
    const { dashboard_id, dashcard_id } = args;

    if (!dashboard_id || !dashcard_id) {
      throw new McpError(
        ErrorCode.InvalidParams,
        "Dashboard ID and Dashcard ID are required"
      );
    }

    try {
      // Approach 1: Direct DELETE (standard approach)
      await this.client.apiCall(
        "DELETE",
        `/api/dashboard/${dashboard_id}/cards/${dashcard_id}`
      );
    } catch (error) {
      // Approach 2: Try alternative endpoint
      try {
        await this.client.apiCall(
          "DELETE",
          `/api/dashboard/${dashboard_id}/dashcard/${dashcard_id}`
        );
      } catch (altError) {
        // Approach 3: Update dashboard without the card via the bulk PUT
        // endpoint. Body key is `cards` (the request schema); GET responses
        // use `dashcards`. Mixing the two produces a `cards: nil` cascade
        // that archives every card on the dashboard.
        const dashboard = await this.client.getDashboard(dashboard_id);
        const updatedCards = (dashboard.dashcards || [])
          .filter((card: any) => card.id !== dashcard_id)
          .map((c: any) => this.toDashcardPayload(c));

        await this.client.apiCall(
          "PUT",
          `/api/dashboard/${dashboard_id}/cards`,
          { cards: updatedCards, tabs: dashboard.tabs || [] }
        );
      }
    }

    return {
      content: [
        {
          type: "text",
          text: `Card with dashcard ID ${dashcard_id} removed from dashboard ${dashboard_id}`,
        },
      ],
    };
  }

  private async updateDashboardCard(args: any): Promise<any> {
    const { dashboard_id, dashcard_id, ...updateFields } = args;

    if (!dashboard_id || !dashcard_id) {
      throw new McpError(
        ErrorCode.InvalidParams,
        "Dashboard ID and Dashcard ID are required"
      );
    }

    if (Object.keys(updateFields).length === 0) {
      throw new McpError(
        ErrorCode.InvalidParams,
        "No fields provided for update"
      );
    }

    let result;

    try {
      // Approach 1: Direct PUT to specific card
      result = await this.client.apiCall(
        "PUT",
        `/api/dashboard/${dashboard_id}/cards/${dashcard_id}`,
        updateFields
      );
    } catch (error) {
      // Approach 2: Try alternative endpoint
      try {
        result = await this.client.apiCall(
          "PUT",
          `/api/dashboard/${dashboard_id}/dashcard/${dashcard_id}`,
          updateFields
        );
      } catch (altError) {
        // Approach 3: Update entire dashboard cards array via the bulk PUT
        // endpoint. Body key is `cards` (request schema); GET returns
        // `dashcards`. Using `dashcards` in the body leaves `cards` nil and
        // Metabase archives every card on the dashboard.
        const dashboard = await this.client.getDashboard(dashboard_id);
        const updatedCards = (dashboard.dashcards || []).map((card: any) =>
          card.id === dashcard_id
            ? this.toDashcardPayload(card, updateFields)
            : this.toDashcardPayload(card)
        );

        result = await this.client.apiCall(
          "PUT",
          `/api/dashboard/${dashboard_id}/cards`,
          { cards: updatedCards, tabs: dashboard.tabs || [] }
        );
      }
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  }

  private async createPublicLink(args: any): Promise<any> {
    const { dashboard_id } = args;
    if (!dashboard_id) throw new McpError(ErrorCode.InvalidParams, "dashboard_id is required");
    const result = await this.client.apiCall("POST", `/api/dashboard/${dashboard_id}/public_link`);
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  }

  private async deletePublicLink(args: any): Promise<any> {
    const { dashboard_id } = args;
    if (!dashboard_id) throw new McpError(ErrorCode.InvalidParams, "dashboard_id is required");
    await this.client.apiCall("DELETE", `/api/dashboard/${dashboard_id}/public_link`);
    return { content: [{ type: "text", text: `Public link for dashboard ${dashboard_id} removed.` }] };
  }

  private async listPublicDashboards(): Promise<any> {
    const dashboards = await this.client.apiCall("GET", `/api/dashboard/public`);
    return { content: [{ type: "text", text: JSON.stringify(dashboards, null, 2) }] };
  }

  private async listEmbeddableDashboards(): Promise<any> {
    const dashboards = await this.client.apiCall("GET", `/api/dashboard/embeddable`);
    return { content: [{ type: "text", text: JSON.stringify(dashboards, null, 2) }] };
  }

  private async copyDashboard(args: any): Promise<any> {
    const { dashboard_id, name, collection_id, is_deep_copy = false } = args;
    if (!dashboard_id) throw new McpError(ErrorCode.InvalidParams, "dashboard_id is required");
    const body: any = { is_deep_copy };
    if (name) body.name = name;
    if (collection_id !== undefined) body.collection_id = collection_id;
    const result = await this.client.apiCall("POST", `/api/dashboard/${dashboard_id}/copy`, body);
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  }

  private async getDashboardRevisions(args: any): Promise<any> {
    const { dashboard_id } = args;
    if (!dashboard_id) throw new McpError(ErrorCode.InvalidParams, "dashboard_id is required");
    const revisions = await this.client.apiCall(
      "GET", `/api/revision`, { entity: "dashboard", id: dashboard_id }
    );
    return { content: [{ type: "text", text: JSON.stringify(revisions, null, 2) }] };
  }

  private async revertDashboard(args: any): Promise<any> {
    const { dashboard_id, revision_id } = args;
    if (!dashboard_id || !revision_id) {
      throw new McpError(ErrorCode.InvalidParams, "dashboard_id and revision_id are required");
    }
    const result = await this.client.apiCall(
      "POST", `/api/revision/revert`,
      { entity: "dashboard", id: dashboard_id, revision_id }
    );
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  }

  private async getDashboardRelated(args: any): Promise<any> {
    const { dashboard_id } = args;
    if (!dashboard_id) throw new McpError(ErrorCode.InvalidParams, "dashboard_id is required");
    const result = await this.client.apiCall("GET", `/api/dashboard/${dashboard_id}/related`);
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  }

  private async getDashboard(args: any): Promise<any> {
    const { dashboard_id } = args;
    if (!dashboard_id) throw new McpError(ErrorCode.InvalidParams, "dashboard_id is required");
    const result = await this.client.apiCall("GET", `/api/dashboard/${dashboard_id}`);
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  }

  private async searchDashboards(args: any): Promise<any> {
    const { query } = args;
    if (!query) throw new McpError(ErrorCode.InvalidParams, "query is required");
    const result = await this.client.apiCall("GET", `/api/search?q=${encodeURIComponent(query)}&models=dashboard`);
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  }

  private async executeDashboardCard(args: any): Promise<any> {
    const { dashboard_id, dashcard_id, card_id, parameters = [] } = args;
    if (!dashboard_id) throw new McpError(ErrorCode.InvalidParams, "dashboard_id is required");
    if (!dashcard_id) throw new McpError(ErrorCode.InvalidParams, "dashcard_id is required");
    if (!card_id) throw new McpError(ErrorCode.InvalidParams, "card_id is required");
    const result = await this.client.apiCall(
      "POST",
      `/api/dashboard/${dashboard_id}/dashcard/${dashcard_id}/card/${card_id}/query`,
      { parameters }
    );
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  }

  private async favoriteDashboard(args: any): Promise<any> {
    const { dashboard_id } = args;
    if (!dashboard_id) throw new McpError(ErrorCode.InvalidParams, "dashboard_id is required");
    const result = await this.client.apiCall("POST", `/api/dashboard/${dashboard_id}/favorite`);
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  }

  private async unfavoriteDashboard(args: any): Promise<any> {
    const { dashboard_id } = args;
    if (!dashboard_id) throw new McpError(ErrorCode.InvalidParams, "dashboard_id is required");
    await this.client.apiCall("DELETE", `/api/dashboard/${dashboard_id}/favorite`);
    return { content: [{ type: "text", text: `Dashboard ${dashboard_id} removed from favourites.` }] };
  }

  private async addTextBlock(args: any): Promise<any> {
    const {
      dashboard_id,
      text,
      visualization_settings = {},
      row = 0,
      col = 0,
      size_x = 4,
      size_y = 2,
    } = args;
    if (!dashboard_id) throw new McpError(ErrorCode.InvalidParams, "dashboard_id is required");
    if (!text) throw new McpError(ErrorCode.InvalidParams, "text is required");

    const body = {
      cardId: null,
      row,
      col,
      size_x,
      size_y,
      series: [],
      visualization_settings: {
        virtual_card: {
          name: null,
          display: "text",
          dataset_query: {},
          visualization_settings: {},
        },
        text,
        ...visualization_settings,
      },
    };

    const result = await this.client.apiCall("POST", `/api/dashboard/${dashboard_id}/cards`, body);
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  }

  private async updateDashcard(args: any): Promise<any> {
    const { dashboard_id, dashcard_id, ...updateFields } = args;
    if (!dashboard_id) throw new McpError(ErrorCode.InvalidParams, "dashboard_id is required");
    if (!dashcard_id) throw new McpError(ErrorCode.InvalidParams, "dashcard_id is required");

    const dashboard = await this.client.getDashboard(dashboard_id);
    const updatedCards = (dashboard.dashcards || []).map((card: any) =>
      card.id === dashcard_id
        ? this.toDashcardPayload(card, updateFields)
        : this.toDashcardPayload(card)
    );

    const result = await this.client.apiCall(
      "PUT",
      `/api/dashboard/${dashboard_id}/cards`,
      { cards: updatedCards, tabs: dashboard.tabs || [] }
    );
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  }

  private async updateDashboardCards(args: any): Promise<any> {
    const { dashboard_id, cards } = args;
    if (!dashboard_id) throw new McpError(ErrorCode.InvalidParams, "dashboard_id is required");
    if (!cards) throw new McpError(ErrorCode.InvalidParams, "cards is required");

    const result = await this.client.apiCall(
      "PUT",
      `/api/dashboard/${dashboard_id}/cards`,
      { cards }
    );
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  }

  private async saveDashboard(args: any): Promise<any> {
    const { dashboard_id, dashboard } = args;
    if (!dashboard_id) throw new McpError(ErrorCode.InvalidParams, "dashboard_id is required");
    if (!dashboard) throw new McpError(ErrorCode.InvalidParams, "dashboard is required");

    const result = await this.client.apiCall("PUT", `/api/dashboard/${dashboard_id}`, dashboard);
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  }

  private async saveDashboardToCollection(args: any): Promise<any> {
    const { dashboard_id, collection_id } = args;
    if (!dashboard_id) throw new McpError(ErrorCode.InvalidParams, "dashboard_id is required");
    if (collection_id === undefined) throw new McpError(ErrorCode.InvalidParams, "collection_id is required");

    const result = await this.client.apiCall(
      "PUT",
      `/api/dashboard/${dashboard_id}`,
      { collection_id }
    );
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  }

  private async getDashboardQueries(args: any): Promise<any> {
    const { dashboard_id } = args;
    if (!dashboard_id) throw new McpError(ErrorCode.InvalidParams, "dashboard_id is required");

    const dashboard = await this.client.apiCall("GET", `/api/dashboard/${dashboard_id}`);
    const allCards = dashboard.ordered_cards || dashboard.dashcards || [];

    const queries = allCards
      .filter((dc: any) => dc.card != null)
      .map((dc: any) => ({
        dashcard_id: dc.id,
        card_id: dc.card.id,
        card_name: dc.card.name,
        display: dc.card.display,
        dataset_query: dc.card.dataset_query,
      }));

    return { content: [{ type: "text", text: JSON.stringify(queries, null, 2) }] };
  }
}

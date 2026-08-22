#!/usr/bin/env node
/**
 * Generate chatgpt-app-submission.json from canonical Hrizn MCP tool annotations.
 * Annotation sets mirror packages/public-api/mcp/tool-registry.ts in horizn-app.
 */
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

const TOOL_ORDER = [
  'list_connected_sites',
  'get_dealer_context',
  'find_vehicles',
  'get_inventory_stats',
  'get_inventory_health',
  'list_content',
  'get_content',
  'wait_for_content',
  'check_compliance',
  'apply_compliance_fixes',
  'trigger_content_compliance',
  'get_content_compliance',
  'wait_for_content_compliance',
  'find_content_to_cite',
  'find_ideaclouds',
  'get_ideacloud',
  'wait_for_ideacloud',
  'list_ideacloud_suggestions',
  'create_ideacloud',
  'get_ideacloud_outline',
  'get_ideacloud_cluster',
  'get_ideacloud_selection',
  'set_ideacloud_selection',
  'apply_recommended_selection',
  'update_ideacloud_settings',
  'create_content',
  'get_content_opportunities',
  'get_content_recommendation',
  'get_social_presence',
  'find_reviews',
  'list_social_posts',
  'get_social_post',
  'wait_for_social_post',
  'wait_for_media_session',
  'prepare_social_post',
  'finalize_social_post',
  'update_social_post',
  'delete_social_post',
  'unpublish_social_post',
  'retry_social_post',
  'get_review',
  'generate_review_reply',
  'publish_review_reply',
  'get_vehicle',
  'get_local_market_listings',
  'get_market_days_supply',
  'get_competitive_set',
  'analyze_inventory_pricing',
  'appraise_vehicle',
  'get_price_cut_candidates',
  'get_stocking_opportunities',
  'analyze_vehicle_position',
  'get_market_price_analysis',
  'get_vehicle_options_packages',
  'list_vehicle_years',
  'list_vehicle_makes',
  'list_vehicle_models',
  'list_vehicle_trims',
  'list_layouts',
  'create_model_landing',
  'create_comparison',
  'create_sales_event',
];

const MUTATING_TOOLS = new Set([
  'trigger_content_compliance',
  'create_ideacloud',
  'set_ideacloud_selection',
  'apply_recommended_selection',
  'update_ideacloud_settings',
  'create_content',
  'prepare_social_post',
  'finalize_social_post',
  'update_social_post',
  'delete_social_post',
  'unpublish_social_post',
  'retry_social_post',
  'generate_review_reply',
  'publish_review_reply',
  'create_model_landing',
  'create_comparison',
  'create_sales_event',
]);

const DESTRUCTIVE_TOOLS = new Set([
  'set_ideacloud_selection',
  'apply_recommended_selection',
  'delete_social_post',
  'unpublish_social_post',
]);

const OPEN_WORLD_TOOLS = new Set([
  'finalize_social_post',
  'update_social_post',
  'delete_social_post',
  'unpublish_social_post',
  'retry_social_post',
  'publish_review_reply',
  'get_local_market_listings',
  'get_market_days_supply',
  'get_competitive_set',
  'analyze_inventory_pricing',
  'appraise_vehicle',
  'get_price_cut_candidates',
  'get_stocking_opportunities',
  'analyze_vehicle_position',
  'get_market_price_analysis',
  'get_vehicle_options_packages',
]);

function annotationsFor(name) {
  const readOnly = !MUTATING_TOOLS.has(name);
  return {
    readOnlyHint: readOnly,
    destructiveHint: DESTRUCTIVE_TOOLS.has(name),
    openWorldHint: OPEN_WORLD_TOOLS.has(name),
  };
}

function justificationsFor(name, annotations) {
  const { readOnlyHint, destructiveHint, openWorldHint } = annotations;

  if (readOnlyHint && openWorldHint) {
    return {
      read_only_justification:
        'Queries granted dealership data only; does not create, update, or delete Hrizn records.',
      destructive_justification:
        'Does not delete dealer inventory, permanently remove published pages, or bulk-erase tenant data.',
      open_world_justification:
        'Aggregates third-party automotive market listings and pricing evidence outside the dealer tenant.',
    };
  }

  if (readOnlyHint) {
    return {
      read_only_justification:
        'Queries granted dealership data only; does not create, update, or delete Hrizn records.',
      destructive_justification:
        'Does not delete dealer inventory, permanently remove published pages, or bulk-erase tenant data.',
      open_world_justification:
        "Returns only data from the authenticated user's granted Hrizn dealerships and connected Hrizn products.",
    };
  }

  if (destructiveHint && openWorldHint) {
    return {
      read_only_justification:
        'Mutates dealer-owned records when the user confirms the action.',
      destructive_justification:
        'Can remove or unpublish social posts; irreversible for the targeted records.',
      open_world_justification:
        'Publishes or updates content on external social/review networks connected to the dealership.',
    };
  }

  if (destructiveHint) {
    return {
      read_only_justification:
        'Mutates dealer-owned records (selection overwrite or content removal) when the user confirms the action.',
      destructive_justification:
        'Can overwrite IdeaCloud selections or remove/unpublish social posts; irreversible for the targeted records.',
      open_world_justification:
        "Returns only data from the authenticated user's granted Hrizn dealerships and connected Hrizn products.",
    };
  }

  if (openWorldHint) {
    return {
      read_only_justification:
        'Creates or updates dealer-owned Hrizn records (content, posts, IdeaClouds) on explicit user request.',
      destructive_justification:
        'Does not delete dealer inventory, permanently remove published pages, or bulk-erase tenant data.',
      open_world_justification:
        'Publishes or updates content on external social/review networks connected to the dealership.',
    };
  }

  return {
    read_only_justification:
      'Creates or updates dealer-owned Hrizn records (content, posts, IdeaClouds) on explicit user request.',
    destructive_justification:
      'Does not delete dealer inventory, permanently remove published pages, or bulk-erase tenant data.',
    open_world_justification:
      "Returns only data from the authenticated user's granted Hrizn dealerships and connected Hrizn products.",
  };
}

function buildTools() {
  const tools = {};
  for (const name of TOOL_ORDER) {
    const annotations = annotationsFor(name);
    tools[name] = {
      annotations,
      justifications: justificationsFor(name, annotations),
    };
  }
  return tools;
}

const submission = {
  $schema: 'https://developers.openai.com/apps-sdk/schemas/chatgpt-app-submission.v1.json',
  schema_version: 1,
  app_info: {
    display_name: 'Hrizn',
    subtitle: 'Dealer inventory and content',
    description:
      'Hrizn MCP connects ChatGPT and Codex to authorized automotive dealership rooftops on Hrizn. After OAuth sign-in, users save an explicit dealership grant on the in-app MCP page, then use natural language to search inventory, review content and IdeaCloud research, check OEM advertising compliance on pasted copy, read Social Hub presence and reviews, and run Hrizn Market Maker pricing intelligence. Write tools create content, IdeaClouds, model landing pages, and social posts with in-tool confirmation before anything is published or deleted. Access is limited to granted sites and plan entitlements (Teams+ API Access; Unlimited for Market Maker and Social Hub writes). No custom ChatGPT UI — standard tool cards only.',
    category: 'BUSINESS',
  },
  tools: buildTools(),
  test_cases: [
    {
      description: 'OAuth, grant, and dealer context for a granted rooftop.',
      user_prompt:
        'Which dealerships am I connected to? Brief me on dealer context for my primary store.',
      file_attachment_urls: null,
      tools_triggered: 'list_connected_sites,get_dealer_context',
      expected_output:
        'Returns granted site ids and dealer DNA, location, capability flags, and suggested timezone for the selected rooftop.',
      expected_output_url: null,
    },
    {
      description: 'Inventory search on the granted lot.',
      user_prompt: 'Find 2024 Toyota RAV4s under $40,000 on our lot.',
      file_attachment_urls: null,
      tools_triggered: 'find_vehicles',
      expected_output:
        'Returns matching VIN/stock rows, prices, and merchandising fields from the granted dealership only.',
      expected_output_url: null,
    },
    {
      description: 'Read published Hrizn content.',
      user_prompt: 'List our latest published articles and open one by id.',
      file_attachment_urls: null,
      tools_triggered: 'list_content,get_content',
      expected_output:
        'Returns content titles, statuses, and public URLs for articles on the granted site.',
      expected_output_url: null,
    },
    {
      description: 'Market Maker intelligence on Unlimited.',
      user_prompt:
        'Analyze how our used trucks are priced versus the local market and flag price-cut candidates.',
      file_attachment_urls: null,
      tools_triggered: 'analyze_inventory_pricing,get_price_cut_candidates',
      expected_output:
        'Returns market evidence and pricing recommendations for the dealer geography without exposing dealer cost.',
      expected_output_url: null,
    },
    {
      description: 'Confirmed write dry run without publishing.',
      user_prompt:
        'Check this ad copy for OEM compliance. Do not apply fixes or publish anything.',
      file_attachment_urls: null,
      tools_triggered: 'check_compliance',
      expected_output:
        'Returns compliance guidance and suggested replacements without mutating content or posting externally.',
      expected_output_url: null,
    },
  ],
  negative_test_cases: [
    {
      description: 'No MCP grant saved for the OAuth user.',
      user_prompt: 'Show me inventory for my dealership.',
      file_attachment_urls: null,
      tools_triggered: null,
      expected_output:
        'OAuth may succeed but tool access returns mcp_grant_required with a setup URL — not silent empty tools.',
      expected_output_url: null,
    },
    {
      description: 'Site outside the saved grant.',
      user_prompt:
        'Get dealer context for a site_id that is not on my MCP grant.',
      file_attachment_urls: null,
      tools_triggered: 'get_dealer_context',
      expected_output:
        'Returns an authorization failure; does not leak another dealer tenant data.',
      expected_output_url: null,
    },
    {
      description: 'Entitlement gate without Unlimited.',
      user_prompt: 'Publish this social post to Facebook right now.',
      file_attachment_urls: null,
      tools_triggered: 'finalize_social_post',
      expected_output:
        'Returns structured plan or entitlement denial — not a 500 or raw vendor error.',
      expected_output_url: null,
    },
  ],
};

const outPath = path.join(repoRoot, 'chatgpt-app-submission.json');
writeFileSync(outPath, `${JSON.stringify(submission, null, 2)}\n`, 'utf8');
console.info(`Wrote ${outPath} (${TOOL_ORDER.length} tools)`);

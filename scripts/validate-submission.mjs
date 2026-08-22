#!/usr/bin/env node
/**
 * Validate chatgpt-app-submission.json for OpenAI Apps portal upload.
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const submissionPath = path.join(repoRoot, 'chatgpt-app-submission.json');

const REQUIRED_TOOL_HINTS = ['readOnlyHint', 'openWorldHint', 'destructiveHint'];
const REQUIRED_JUSTIFICATIONS = [
  'read_only_justification',
  'open_world_justification',
  'destructive_justification',
];
const CATEGORIES = new Set([
  'BUSINESS',
  'COLLABORATION',
  'DESIGN',
  'DEVELOPER_TOOLS',
  'EDUCATION',
  'ENTERTAINMENT',
  'FINANCE',
  'FOOD',
  'LIFESTYLE',
  'NEWS',
  'PRODUCTIVITY',
  'SHOPPING',
  'TRAVEL',
]);

const errors = [];

function fail(message) {
  errors.push(message);
}

function loadSubmission() {
  let raw;
  try {
    raw = readFileSync(submissionPath, 'utf8');
  } catch {
    fail(`Missing ${submissionPath}. Run: node scripts/generate-submission.mjs`);
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    fail(`Invalid JSON in chatgpt-app-submission.json: ${error.message}`);
    return null;
  }
}

function validateAppInfo(appInfo) {
  if (!appInfo || typeof appInfo !== 'object') {
    fail('app_info is required.');
    return;
  }

  if (typeof appInfo.display_name !== 'string' || appInfo.display_name.length === 0) {
    fail('app_info.display_name is required.');
  }

  if (typeof appInfo.subtitle !== 'string' || appInfo.subtitle.length === 0) {
    fail('app_info.subtitle is required.');
  } else if (appInfo.subtitle.length > 30) {
    fail(`app_info.subtitle must be ≤30 characters (got ${appInfo.subtitle.length}).`);
  }

  if (typeof appInfo.description !== 'string' || appInfo.description.length === 0) {
    fail('app_info.description is required.');
  }

  if (!CATEGORIES.has(appInfo.category)) {
    fail(`app_info.category must be one of: ${[...CATEGORIES].join(', ')}`);
  }
}

function validateTools(tools) {
  if (!tools || typeof tools !== 'object' || Array.isArray(tools)) {
    fail('tools must be a non-empty object.');
    return;
  }

  const names = Object.keys(tools);
  if (names.length === 0) {
    fail('tools must include at least one MCP tool.');
    return;
  }

  for (const name of names) {
    const entry = tools[name];
    if (!entry?.annotations || !entry?.justifications) {
      fail(`tools.${name} must include annotations and justifications.`);
      continue;
    }

    for (const hint of REQUIRED_TOOL_HINTS) {
      if (typeof entry.annotations[hint] !== 'boolean') {
        fail(`tools.${name}.annotations.${hint} must be a boolean.`);
      }
    }

    for (const key of REQUIRED_JUSTIFICATIONS) {
      if (typeof entry.justifications[key] !== 'string' || entry.justifications[key].length === 0) {
        fail(`tools.${name}.justifications.${key} is required.`);
      }
    }
  }
}

function validateTestCases(cases, label, { exactCount, allowNullTools }) {
  if (!Array.isArray(cases)) {
    fail(`${label} must be an array.`);
    return;
  }

  if (cases.length !== exactCount) {
    fail(`${label} must contain exactly ${exactCount} entries (got ${cases.length}).`);
  }

  for (const [index, testCase] of cases.entries()) {
    const prefix = `${label}[${index}]`;
    if (typeof testCase.description !== 'string' || testCase.description.length === 0) {
      fail(`${prefix}.description is required.`);
    }
    if (typeof testCase.user_prompt !== 'string' || testCase.user_prompt.length === 0) {
      fail(`${prefix}.user_prompt is required.`);
    }
    if (typeof testCase.expected_output !== 'string' || testCase.expected_output.length === 0) {
      fail(`${prefix}.expected_output is required.`);
    }

    const toolsTriggered = testCase.tools_triggered;
    if (allowNullTools && toolsTriggered === null) {
      continue;
    }
    if (typeof toolsTriggered !== 'string' || toolsTriggered.length === 0) {
      fail(`${prefix}.tools_triggered must be a comma-separated tool list or null for negative cases.`);
    }
  }
}

const PLUGIN_DIR = path.join(repoRoot, 'plugins', 'hrizn');

function readJsonFile(filePath, label) {
  try {
    return JSON.parse(readFileSync(filePath, 'utf8'));
  } catch {
    fail(`${label} is missing or invalid.`);
    return null;
  }
}

function validatePluginAssets(pluginInterface) {
  const assetRefs = [
    ['composerIcon', pluginInterface.composerIcon],
    ['logo', pluginInterface.logo],
    ...(pluginInterface.screenshots ?? []).map((entry, index) => [`screenshots[${index}]`, entry]),
  ];

  for (const [field, ref] of assetRefs) {
    if (typeof ref !== 'string' || ref.length === 0) {
      fail(`plugin.json interface.${field} is required.`);
      continue;
    }
    if (!ref.startsWith('./')) {
      fail(`plugin.json interface.${field} must be a relative path beginning with "./".`);
      continue;
    }
    if (!existsSync(path.join(PLUGIN_DIR, ref))) {
      fail(`plugin.json interface.${field} points at missing asset ${ref}`);
    }
  }
}

function validateListingFiles() {
  const mcp = readJsonFile(path.join(PLUGIN_DIR, '.mcp.json'), 'plugins/hrizn/.mcp.json');
  if (mcp && mcp.mcpServers?.hrizn?.url !== 'https://mcp.app.hrizn.io/mcp') {
    fail('plugins/hrizn/.mcp.json must point hrizn at https://mcp.app.hrizn.io/mcp');
  }

  const plugin = readJsonFile(
    path.join(PLUGIN_DIR, '.codex-plugin', 'plugin.json'),
    'plugins/hrizn/.codex-plugin/plugin.json',
  );
  if (plugin) {
    if (plugin.name !== 'hrizn') {
      fail('plugin.json name must be "hrizn" to match the plugin directory.');
    }
    if (plugin.mcpServers !== './.mcp.json') {
      fail('plugin.json must declare mcpServers as "./.mcp.json".');
    }
    if (!plugin.interface?.displayName) {
      fail('plugin.json requires interface.displayName.');
    }
    if ((plugin.interface?.defaultPrompt ?? []).length > 3) {
      fail('plugin.json interface.defaultPrompt accepts at most 3 entries.');
    }
    validatePluginAssets(plugin.interface ?? {});
  }

  const marketplace = readJsonFile(
    path.join(repoRoot, '.agents', 'plugins', 'marketplace.json'),
    '.agents/plugins/marketplace.json',
  );
  if (marketplace) {
    const entry = (marketplace.plugins ?? []).find((item) => item?.name === 'hrizn');
    if (!entry) {
      fail('marketplace.json must list a plugin entry named "hrizn".');
    } else if (entry.source?.path !== './plugins/hrizn') {
      fail('marketplace.json hrizn entry must source ./plugins/hrizn.');
    } else if (!entry.policy?.installation || !entry.policy?.authentication) {
      fail('marketplace.json hrizn entry requires policy.installation and policy.authentication.');
    }
  }
}

const submission = loadSubmission();
if (submission) {
  if (submission.schema_version !== 1) {
    fail('schema_version must be 1.');
  }

  validateAppInfo(submission.app_info);
  validateTools(submission.tools);
  validateTestCases(submission.test_cases, 'test_cases', {
    exactCount: 5,
    allowNullTools: false,
  });
  validateTestCases(submission.negative_test_cases, 'negative_test_cases', {
    exactCount: 3,
    allowNullTools: true,
  });
  validateListingFiles();
}

if (errors.length > 0) {
  console.error('Validation failed:');
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

const toolCount = submission ? Object.keys(submission.tools).length : 0;
console.log(`Validation passed (${toolCount} tools, 5 positive + 3 negative test cases).`);

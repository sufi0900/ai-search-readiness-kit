/**
 * Single source of truth for companion visual browser tools.
 * Every slug is kept identical across domain migrations so updating TOOL_BASE_URL
 * updates every CLI hint and report link in one place.
 */

export const TOOL_BASE_URL = 'https://doitwithai.tools';

export const TOOL_LINKS = {
  robotsTxtGenerator: `${TOOL_BASE_URL}/tools/robots-txt-generator`,
  llmsTxtGenerator: `${TOOL_BASE_URL}/tools/llms-txt-generator`,
  schemaMarkupGenerator: `${TOOL_BASE_URL}/tools/schema-markup-generator`,
  structuredDataValidator: `${TOOL_BASE_URL}/tools/structured-data-validator`,
  faqSchemaValidator: `${TOOL_BASE_URL}/tools/faq-schema-validator`,
  entitySameAsFinder: `${TOOL_BASE_URL}/tools/entity-sameas-finder`,
  aiCitationReadinessChecker: `${TOOL_BASE_URL}/tools/ai-citation-readiness-checker`,
  eeatContentAuditor: `${TOOL_BASE_URL}/tools/eeat-content-auditor`,
  allFreeTools: `${TOOL_BASE_URL}/tools`,
  offlineToolkit: `${TOOL_BASE_URL}/tools/downloadable-ai-tools`,
};

/**
 * Actions tool runner
 *
 * 붙일 위치: korean-law-mcp 저장소의 src/actions/tool-runner.ts
 *
 * 목적:
 * - 기존 MCP handler를 그대로 재사용
 * - Actions REST route에서 tool_name + params 형태로 호출
 * - 법제처 OC 키는 서버 환경변수(LAW_OC/KOREAN_LAW_API_KEY)로만 주입
 */

import { LawApiClient } from "../lib/api-client.js"
import { formatToolError } from "../lib/errors.js"
import type { LooseToolResponse } from "../lib/types.js"
import { allTools } from "../tool-registry.js"
import { setAllToolsRef } from "../tools/meta-tools.js"

export interface ActionToolResult {
  ok: boolean
  tool: string
  resultText: string
  isError: boolean
  warnings: string[]
  meta: {
    elapsedMs: number
    contentCount: number
  }
}

const LAW_OC = process.env.LAW_OC || process.env.KOREAN_LAW_API_KEY || ""
const apiClient = new LawApiClient({ apiKey: LAW_OC })

const toolMap = new Map(allTools.map((tool) => [tool.name, tool]))

// discover_tools / execute_tool이 전체 도구 목록을 볼 수 있도록 런타임 주입
setAllToolsRef(allTools)

function normalizeContent(result: LooseToolResponse): string {
  return (result.content ?? [])
    .map((item) => item?.text ?? "")
    .filter(Boolean)
    .join("\n\n")
}

function extractWarnings(text: string, isError: boolean): string[] {
  const warnings: string[] = []

  if (isError) warnings.push("tool_returned_error")
  if (/\[NOT_FOUND\]/.test(text)) warnings.push("not_found")
  if (/\[HALLUCINATION_DETECTED\]/.test(text)) warnings.push("hallucination_detected")
  if (/추측하지 마세요|생성하지 마세요/.test(text)) warnings.push("do_not_guess")
  if (/API 키|인증키/.test(text)) warnings.push("api_key_issue")

  return [...new Set(warnings)]
}

/**
 * 클라이언트가 apiKey를 보내더라도 기본적으로 무시한다.
 * 서버의 LAW_OC/KOREAN_LAW_API_KEY만 사용해 키 노출과 사용자별 키 오염을 방지한다.
 */
function sanitizeParams(params: unknown): Record<string, unknown> {
  if (!params || typeof params !== "object" || Array.isArray(params)) return {}

  const sanitized = { ...(params as Record<string, unknown>) }
  delete sanitized.apiKey

  if (LAW_OC) sanitized.apiKey = LAW_OC
  return sanitized
}

export function getRegisteredToolNames(): string[] {
  return [...toolMap.keys()].sort()
}

export async function callKoreanLawTool(
  toolName: string,
  params: unknown
): Promise<ActionToolResult> {
  const startedAt = Date.now()
  const tool = toolMap.get(toolName)

  if (!tool) {
    const resultText = `도구를 찾을 수 없습니다: ${toolName}`
    return {
      ok: false,
      tool: toolName,
      resultText,
      isError: true,
      warnings: ["unknown_tool"],
      meta: { elapsedMs: Date.now() - startedAt, contentCount: 0 },
    }
  }

  try {
    const parsed = tool.schema.parse(sanitizeParams(params))
    const result = await tool.handler(apiClient, parsed)
    const resultText = normalizeContent(result)
    const isError = !!result.isError

    return {
      ok: !isError,
      tool: toolName,
      resultText,
      isError,
      warnings: extractWarnings(resultText, isError),
      meta: {
        elapsedMs: Date.now() - startedAt,
        contentCount: result.content?.length ?? 0,
      },
    }
  } catch (error) {
    const formatted = formatToolError(error as Error, toolName)
    const resultText = normalizeContent(formatted)

    return {
      ok: false,
      tool: toolName,
      resultText,
      isError: true,
      warnings: extractWarnings(resultText, true),
      meta: {
        elapsedMs: Date.now() - startedAt,
        contentCount: formatted.content?.length ?? 0,
      },
    }
  }
}

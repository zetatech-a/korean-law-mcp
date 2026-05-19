#!/usr/bin/env node

/**
 * Korean Law MCP Server
 * 국가법령정보센터 API 기반 MCP 서버
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { LawApiClient } from "./lib/api-client.js"
import { registerTools } from "./tool-registry.js"
import { startHTTPServer } from "./server/http-server.js"
import { startActionsServer } from "./server/actions-server.js"
import { VERSION } from "./version.js"

// API 클라이언트 초기화 (LAW_OC 또는 KOREAN_LAW_API_KEY 지원)
const LAW_OC = process.env.LAW_OC || process.env.KOREAN_LAW_API_KEY || ""
const apiClient = new LawApiClient({ apiKey: LAW_OC })

// MCP 서버 팩토리 (HTTP 모드: 세션마다 새 인스턴스 필요)
function createServer(): Server {
  const s = new Server(
    { name: "korean-law", version: VERSION },
    { capabilities: { tools: {} } }
  )
  registerTools(s, apiClient)
  return s
}

// 서버 시작
async function main() {
  const args = process.argv.slice(2)

  // setup 서브커맨드: npx korean-law-mcp setup
  if (args[0] === "setup") {
    const { runSetup } = await import("./setup.js")
    await runSetup()
    return
  }

  const modeIndex = args.indexOf("--mode")
  const mode = modeIndex !== -1 ? args[modeIndex + 1] : "stdio"
  const portIndex = args.indexOf("--port")
  const portValue = portIndex !== -1 ? args[portIndex + 1] : process.env.PORT
  const port = Number.parseInt(portValue ?? "8000", 10)

  if (!Number.isInteger(port) || port <= 0) {
  throw new Error(`Invalid port: ${portValue}`)
  }

  if (mode === "http" || mode === "sse") {
  await startHTTPServer(createServer, port)
  } else if (mode === "actions") {
  await startActionsServer(port)
  } else {
    // STDIO 모드
    // stdout 오염 방지: MCP JSON-RPC 프로토콜 보호
    const stderrWrite = (...args: unknown[]) =>
      process.stderr.write(args.map(String).join(" ") + "\n")
    console.log = console.warn = console.info = console.debug = stderrWrite
    const server = createServer()
    const transport = new StdioServerTransport()
    await server.connect(transport)
  }
}

main().catch((error) => {
  console.error("Server error:", error)
  process.exit(1)
})

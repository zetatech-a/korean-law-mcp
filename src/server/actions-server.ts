/**
 * Actions HTTP server
 *
 * 붙일 위치: korean-law-mcp 저장소의 src/server/actions-server.ts
 *
 * 실행:
 *   LAW_OC=... ACTION_API_KEY=... npm run build
 *   node build/index.js --mode actions --port 8000
 */

import express, { type Request, type Response, type NextFunction } from "express"
import { VERSION } from "../version.js"
import { actionRoutes } from "../actions/action-routes.js"
import { callKoreanLawTool, getRegisteredToolNames } from "../actions/tool-runner.js"

function requireActionKey(req: Request, res: Response, next: NextFunction) {
  const configuredKey = process.env.ACTION_API_KEY
  if (!configuredKey) return next()

  const authorization = req.header("authorization") || ""
  const bearer = authorization.toLowerCase().startsWith("bearer ")
    ? authorization.slice(7).trim()
    : ""

  const headerKey = req.header("x-action-key") || ""
  const providedKey = bearer || headerKey

  if (providedKey !== configuredKey) {
    res.status(401).json({
      ok: false,
      error: "unauthorized",
      message: "Invalid or missing Action API key.",
    })
    return
  }

  next()
}

function sendActionError(res: Response, status: number, code: string, message: string) {
  res.status(status).json({
    ok: false,
    error: code,
    message,
  })
}

export async function startActionsServer(port: number) {
  const app = express()

  app.set("trust proxy", process.env.TRUST_PROXY ?? "1")
  app.use(express.json({ limit: process.env.ACTIONS_BODY_LIMIT || "1mb" }))

  app.use((req, res, next) => {
    res.header("X-Content-Type-Options", "nosniff")
    res.header("Referrer-Policy", "strict-origin-when-cross-origin")
    next()
  })

  app.get("/", (_req, res) => {
    res.json({
      name: "Korean Law Actions API",
      version: VERSION,
      status: "running",
      endpoints: {
        health: "/health",
        openapi: "/openapi.yaml",
        routes: "/v1/routes",
      },
      auth: process.env.ACTION_API_KEY ? "required" : "disabled",
    })
  })

  app.get("/health", (_req, res) => {
    res.json({
      ok: true,
      status: "ok",
      version: VERSION,
      timestamp: new Date().toISOString(),
    })
  })

  app.get("/v1/routes", requireActionKey, (_req, res) => {
    res.json({
      ok: true,
      routes: actionRoutes,
      registeredTools: getRegisteredToolNames(),
    })
  })

  // openapi.yaml은 배포 시 src/actions/openapi.yaml 파일을 정적 제공하거나,
  // Actions 설정 화면에 직접 붙여넣는 용도로 사용한다.
  app.get("/openapi.yaml", (_req, res) => {
    sendActionError(
      res,
      404,
      "openapi_yaml_not_bundled",
      "OpenAPI YAML is provided as src/actions/openapi.yaml. Paste it into GPT Actions or serve it statically in your deployment."
    )
  })

  for (const route of actionRoutes) {
    app.post(route.path, requireActionKey, async (req, res) => {
      const body = req.body
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        sendActionError(res, 400, "invalid_json_body", "Request body must be a JSON object.")
        return
      }

      const params = {
        ...(body as Record<string, unknown>),
        ...(route.fixedParams ?? {}),
      }

      const result = await callKoreanLawTool(route.tool, params)
      res.status(result.isError ? 422 : 200).json(result)
    })
  }

  // 고급 사용자용 범용 실행 endpoint. GPT에는 되도록 executeTool operation을 사용하게 하고,
  // 임의 toolName 직접 실행은 테스트/운영자용으로 남긴다.
  app.post("/v1/tools/:toolName", requireActionKey, async (req, res) => {
    const rawToolName = req.params.toolName
    const toolName = Array.isArray(rawToolName) ? rawToolName[0] : rawToolName
    const body = req.body

    if (!toolName || typeof toolName !== "string") {
      sendActionError(res, 400, "invalid_tool_name", "toolName path parameter is required.")
      return
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      sendActionError(res, 400, "invalid_json_body", "Request body must be a JSON object.")
      return
    }

    const result = await callKoreanLawTool(toolName, body)
    res.status(result.isError ? 422 : 200).json(result)
  })

  app.use((_req, res) => {
    sendActionError(res, 404, "not_found", "Route not found.")
  })

  app.listen(port, () => {
    console.error(`Korean Law Actions API listening on http://localhost:${port}`)
  })
}

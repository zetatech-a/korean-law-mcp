/**
 * Actions REST route registry
 *
 * 붙일 위치: korean-law-mcp 저장소의 src/actions/action-routes.ts
 */

export interface ActionRoute {
  method: "post"
  path: string
  operationId: string
  tool: string
  description: string
  fixedParams?: Record<string, unknown>
}

export const actionRoutes: ActionRoute[] = [
  // Core law lookup
  {
    method: "post",
    path: "/v1/law/search",
    operationId: "searchLaw",
    tool: "search_law",
    description: "법령명 검색. getLawText 전에 lawId/mst 확보용.",
  },
  {
    method: "post",
    path: "/v1/law/text",
    operationId: "getLawText",
    tool: "get_law_text",
    description: "현행/특정 시행일 법령 전문 또는 특정 조문 조회.",
  },
  {
    method: "post",
    path: "/v1/law/article-detail",
    operationId: "getArticleDetail",
    tool: "get_article_detail",
    description: "조항/호/목 단위 정밀 조문 조회.",
  },
  {
    method: "post",
    path: "/v1/law/annexes",
    operationId: "getAnnexes",
    tool: "get_annexes",
    description: "별표/별지서식/처분기준표/수수료표 조회.",
  },

  // Unified decisions
  {
    method: "post",
    path: "/v1/decisions/search",
    operationId: "searchDecisions",
    tool: "search_decisions",
    description: "판례·해석례·헌재·행심·조세심판·관세·국세청·공정위·개인정보위·노동위 등 통합 검색.",
  },
  {
    method: "post",
    path: "/v1/decisions/text",
    operationId: "getDecisionText",
    tool: "get_decision_text",
    description: "searchDecisions 결과의 전문 조회.",
  },

  // Reliability / graph
  {
    method: "post",
    path: "/v1/citations/verify",
    operationId: "verifyCitations",
    tool: "verify_citations",
    description: "법률 문서나 GPT 답변 내 조문 인용의 실존 여부 검증.",
  },
  {
    method: "post",
    path: "/v1/impact/map",
    operationId: "createImpactMap",
    tool: "impact_map",
    description: "특정 조문을 인용한 판례·해석례·행심·자치법규 영향 그래프.",
  },

  // Chains
  {
    method: "post",
    path: "/v1/chains/full-research",
    operationId: "runFullResearch",
    tool: "chain_full_research",
    description: "법령명이 불명확한 자연어 법률 질문에 대한 종합 리서치.",
  },
  {
    method: "post",
    path: "/v1/chains/law-system",
    operationId: "analyzeLawSystem",
    tool: "chain_law_system",
    description: "법률·시행령·시행규칙 3단 체계와 위임관계 분석.",
  },
  {
    method: "post",
    path: "/v1/chains/action-basis",
    operationId: "analyzeActionBasis",
    tool: "chain_action_basis",
    description: "행정처분·허가·인가·과태료·과징금 근거 종합 분석.",
  },
  {
    method: "post",
    path: "/v1/chains/dispute-prep",
    operationId: "prepareDispute",
    tool: "chain_dispute_prep",
    description: "소송·행정심판·조세심판·노동위·공정위 등 분쟁 대비 리서치.",
  },
  {
    method: "post",
    path: "/v1/chains/amendment-track",
    operationId: "trackAmendments",
    tool: "chain_amendment_track",
    description: "법령·조문 개정이력, 신구대조, 연혁법령 조회.",
  },
  {
    method: "post",
    path: "/v1/chains/ordinance-compare",
    operationId: "compareOrdinances",
    tool: "chain_ordinance_compare",
    description: "조례/규칙과 상위법 위임관계, 전국 유사 조례 비교.",
  },
  {
    method: "post",
    path: "/v1/chains/procedure-detail",
    operationId: "getProcedureDetail",
    tool: "chain_procedure_detail",
    description: "행정절차·처리기한·서식·수수료·별표 근거 종합 조회.",
  },
  {
    method: "post",
    path: "/v1/chains/document-review",
    operationId: "reviewDocument",
    tool: "chain_document_review",
    description: "계약서·약관·협정서 조항별 리스크와 관련 법령/판례 검토.",
  },

  // Scenario shortcuts
  {
    method: "post",
    path: "/v1/scenarios/time-travel",
    operationId: "compareLawAcrossDates",
    tool: "chain_amendment_track",
    description: "두 시점 사이 법령 본문 자동 비교.",
    fixedParams: { scenario: "time_travel" },
  },
  {
    method: "post",
    path: "/v1/scenarios/action-plan",
    operationId: "buildCitizenActionPlan",
    tool: "chain_full_research",
    description: "일반 시민 문제에 대한 진단→권리→기관/기한→서류→주의점 실행계획.",
    fixedParams: { scenario: "action_plan" },
  },
  {
    method: "post",
    path: "/v1/scenarios/penalty-analysis",
    operationId: "buildPenaltyAnalysis",
    tool: "chain_action_basis",
    description: "과태료·과징금·영업정지·허가취소 처분기준, 별표, 감경 판례 분석.",
    fixedParams: { scenario: "penalty" },
  },
  {
    method: "post",
    path: "/v1/scenarios/customs-research",
    operationId: "buildCustomsResearch",
    tool: "chain_full_research",
    description: "관세·통관·FTA·수출입 관련 종합 리서치.",
    fixedParams: { scenario: "customs" },
  },
  {
    method: "post",
    path: "/v1/scenarios/ordinance-compliance",
    operationId: "checkOrdinanceCompliance",
    tool: "chain_ordinance_compare",
    description: "조례/규칙의 상위법 적합성 검증.",
    fixedParams: { scenario: "compliance" },
  },
  {
    method: "post",
    path: "/v1/scenarios/procedure-manual",
    operationId: "buildProcedureManual",
    tool: "chain_procedure_detail",
    description: "일선 공무원/실무자용 행정절차 처리 매뉴얼.",
    fixedParams: { scenario: "manual" },
  },
  {
    method: "post",
    path: "/v1/scenarios/delegation-watch",
    operationId: "watchDelegatedLegislation",
    tool: "chain_law_system",
    description: "위임입법 미제정/위임관계 점검.",
    fixedParams: { scenario: "delegation" },
  },
  {
    method: "post",
    path: "/v1/scenarios/legislative-impact",
    operationId: "analyzeLegislativeImpact",
    tool: "chain_law_system",
    description: "상위 법령 개정 시 하위법령/조례 영향도 분석.",
    fixedParams: { scenario: "impact" },
  },
  {
    method: "post",
    path: "/v1/scenarios/timeline",
    operationId: "buildLegalTimeline",
    tool: "chain_amendment_track",
    description: "법령·판례·해석례 시계열 매핑.",
    fixedParams: { scenario: "timeline" },
  },

  // Meta
  {
    method: "post",
    path: "/v1/tools/discover",
    operationId: "discoverTools",
    tool: "discover_tools",
    description: "전문 도구 검색. OpenAPI에 직접 노출되지 않은 내부 도구를 찾을 때 사용.",
  },
  {
    method: "post",
    path: "/v1/tools/execute",
    operationId: "executeTool",
    tool: "execute_tool",
    description: "discoverTools로 찾은 내부 도구 실행.",
  },
]

# Keyword research: v1, v2, and the proposed stream

One run, three ways to get it back. The workflow is the same. The seed is `crm software`, the intent is `commercial`, and the client sells a simple CRM to small US agencies.

The numbers are an example of the shape, not a live Semrush response.

## Which call is which

| | v1 | v2 | Proposed |
|---|---|---|---|
| URL | `POST /api/workflows/{id}/execute` | `POST /api/v2/workflows/{id}/execute` | Same URL as v1 |
| Who uses it | The generated page | Mothership, when it prints a curl for some other caller | The generated page, after we add step lines |
| Exists today | Yes | Yes | No. `chunk` and `final` exist. `step` does not. |
| Finished result | Top-level `output` | `data.output` | `final.data.output`, stored by the page at `/run/output` |
| While the run is open | Nothing, unless `stream: true`. Then agent tokens only. Earlier blocks stay silent. | Same stream, or a `202` receipt you poll. The poll does not name the current block. | A status line per earlier block, then agent tokens, then the same `final`. |
| Earlier block bodies | Not in the response | Only if you list them in `selectedOutputs`. They arrive at the end, in `data.blockOutputs`. | Not sent. The step line is the block name and `start`, `done`, or `error`. |

## What the workflow computed

These are the block results inside the run. Only the last one is the page's result. v1 and v2 do not return the earlier ones unless you ask. The proposal does not return them at all.

**Query variants**

```json
{
  "queries": [
    "crm software",
    "crm software for small business",
    "best crm for agencies",
    "simple crm pipeline software"
  ]
}
```

**SERP**

```json
{
  "results": [
    {
      "query": "crm software",
      "title": "Best CRM Software of 2026",
      "url": "https://example.com/best-crm"
    },
    {
      "query": "best crm for agencies",
      "title": "Agency CRM Comparison",
      "url": "https://example.com/agency-crm"
    }
  ]
}
```

**Scored pages**

```json
{
  "pages": [
    {
      "url": "https://example.com/best-crm",
      "score": 8,
      "reason": "Commercial roundup of small-team CRMs."
    },
    {
      "url": "https://example.com/agency-crm",
      "score": 9,
      "reason": "Written for agencies, matches the brand."
    }
  ]
}
```

**Semrush pool**

```json
{
  "keywords": [
    { "keyword": "crm software", "volume": 40500, "difficulty": 72, "cpc": 18.4 },
    { "keyword": "crm for small business", "volume": 12100, "difficulty": 54, "cpc": 14.2 },
    { "keyword": "best crm for agencies", "volume": 1600, "difficulty": 28, "cpc": 11.5 },
    { "keyword": "simple crm software", "volume": 2400, "difficulty": 33, "cpc": 9.8 }
  ]
}
```

**Ranked pool**

Alignment is scored from 0 to 10, then blended with volume.

```json
{
  "ranked": [
    {
      "keyword": "best crm for agencies",
      "volume": 1600,
      "difficulty": 28,
      "cpc": 11.5,
      "alignment": 9,
      "reason": "Names the buyer and the commercial intent."
    },
    {
      "keyword": "simple crm software",
      "volume": 2400,
      "difficulty": 33,
      "cpc": 9.8,
      "alignment": 8,
      "reason": "Matches the simple-pipeline positioning."
    },
    {
      "keyword": "crm for small business",
      "volume": 12100,
      "difficulty": 54,
      "cpc": 14.2,
      "alignment": 7,
      "reason": "Right buyer size, broader than agencies."
    },
    {
      "keyword": "crm software",
      "volume": 40500,
      "difficulty": 72,
      "cpc": 18.4,
      "alignment": 4,
      "reason": "High volume, too broad and too hard."
    }
  ]
}
```

**Shortlist, the last block**

This is the only object the page binds. `verdict` is `good`, `replaced`, or `insufficient`.

```json
{
  "primary": [
    {
      "keyword": "best crm for agencies",
      "volume": 1600,
      "difficulty": 28,
      "cpc": 11.5,
      "alignment": 9,
      "reason": "Names the buyer and the commercial intent."
    },
    {
      "keyword": "simple crm software",
      "volume": 2400,
      "difficulty": 33,
      "cpc": 9.8,
      "alignment": 8,
      "reason": "Matches the simple-pipeline positioning."
    }
  ],
  "secondary": [
    {
      "keyword": "crm for small business",
      "volume": 12100,
      "difficulty": 54,
      "cpc": 14.2,
      "alignment": 7,
      "reason": "Right buyer size, broader than agencies."
    }
  ],
  "verdict": "good",
  "verdictReason": "Two primaries match agency buyers and stay easy enough to rank. The head term was left off because it is broad and difficult."
}
```

The input on every call below is:

```json
{
  "seed": "crm software",
  "intent": "commercial",
  "client": "Northline",
  "brand": "CRM for small agencies in the US. Simple pipeline, not enterprise."
}
```

## 1. v1

The page calls this today. There are two ways to call it. The saved curl uses the first.

### One JSON body

`POST /api/workflows/wf_keyword/execute`

```json
{
  "input": {
    "seed": "crm software",
    "intent": "commercial",
    "client": "Northline",
    "brand": "CRM for small agencies in the US. Simple pipeline, not enterprise."
  }
}
```

The connection stays open and sends nothing until the run ends. Then one body. `output` is the shortlist. Query variants, the SERP, scored pages, Semrush, and the ranked pool are not in it.

```json
{
  "success": true,
  "executionId": "exec_123",
  "output": {
    "primary": [
      {
        "keyword": "best crm for agencies",
        "volume": 1600,
        "difficulty": 28,
        "cpc": 11.5,
        "alignment": 9,
        "reason": "Names the buyer and the commercial intent."
      },
      {
        "keyword": "simple crm software",
        "volume": 2400,
        "difficulty": 33,
        "cpc": 9.8,
        "alignment": 8,
        "reason": "Matches the simple-pipeline positioning."
      }
    ],
    "secondary": [
      {
        "keyword": "crm for small business",
        "volume": 12100,
        "difficulty": 54,
        "cpc": 14.2,
        "alignment": 7,
        "reason": "Right buyer size, broader than agencies."
      }
    ],
    "verdict": "good",
    "verdictReason": "Two primaries match agency buyers and stay easy enough to rank. The head term was left off because it is broad and difficult."
  },
  "error": null,
  "metadata": {
    "duration": 28000,
    "startTime": "2026-12-17T10:00:00.000Z",
    "endTime": "2026-12-17T10:00:28.000Z"
  }
}
```

For about 28 seconds the page has no rows and no timeline. Then the tables bind `output.primary` and `output.secondary`, and a callout binds `output.verdict`.

### Same URL, streamed

Add `"stream": true`. The response is `text/event-stream`. Each line below is one `data:` frame. The earlier blocks still produce no frame. Only the agent that writes the shortlist sends tokens. Those tokens are pieces of the JSON string, not a parsed object.

```text
data: {"blockId":"b_shortlist","chunk":"{"}

data: {"blockId":"b_shortlist","chunk":"\"primary\":[{"}

data: {"blockId":"b_shortlist","chunk":"\"keyword\":\"best crm for agencies\",\"volume\":1600,\"difficulty\":28,\"cpc\":11.5,\"alignment\":9,\"reason\":\"Names the buyer and the commercial intent.\""}

data: {"blockId":"b_shortlist","chunk":"},{"}

data: {"blockId":"b_shortlist","chunk":"\"keyword\":\"simple crm software\",\"volume\":2400,\"difficulty\":33,\"cpc\":9.8,\"alignment\":8,\"reason\":\"Matches the simple-pipeline positioning.\""}

data: {"blockId":"b_shortlist","chunk":"}],\"secondary\":[{"}

data: {"blockId":"b_shortlist","chunk":"\"keyword\":\"crm for small business\",\"volume\":12100,\"difficulty\":54,\"cpc\":14.2,\"alignment\":7,\"reason\":\"Right buyer size, broader than agencies.\""}

data: {"blockId":"b_shortlist","chunk":"}],\"verdict\":\"good\",\"verdictReason\":\"Two primaries match agency buyers and stay easy enough to rank. The head term was left off because it is broad and difficult.\"}"}

data: {"event":"final","data":{"success":true,"executionId":"exec_123","output":{"primary":[{"keyword":"best crm for agencies","volume":1600,"difficulty":28,"cpc":11.5,"alignment":9,"reason":"Names the buyer and the commercial intent."},{"keyword":"simple crm software","volume":2400,"difficulty":33,"cpc":9.8,"alignment":8,"reason":"Matches the simple-pipeline positioning."}],"secondary":[{"keyword":"crm for small business","volume":12100,"difficulty":54,"cpc":14.2,"alignment":7,"reason":"Right buyer size, broader than agencies."}],"verdict":"good","verdictReason":"Two primaries match agency buyers and stay easy enough to rank. The head term was left off because it is broad and difficult."}}}

data: [DONE]
```

Joined together, the `chunk` values are the shortlist JSON. The page today does not parse that partial string into tables. It waits for `final` and binds `data.output`.

There is still no frame that says "Semrush pool finished". The only progress event v1 already has is `block_complete`, and it fires only for a block named in `selectedOutputs`. Putting `Semrush pool` on that list also folds that block's body into the streamed `output`, so `output` stops being the shortlist. That is the wrong lever for a loader.

## 2. v2

Mothership prints this for another program that wants to call the workflow. The generated page does not call it. The run is the same run.

### One JSON body

`POST /api/v2/workflows/wf_keyword/execute`

```json
{
  "input": {
    "seed": "crm software",
    "intent": "commercial",
    "client": "Northline",
    "brand": "CRM for small agencies in the US. Simple pipeline, not enterprise."
  }
}
```

HTTP 200. The shortlist is under `data.output`, not `output`. `blockOutputs` is null because the request did not name any blocks. `status` is `completed` even though HTTP is 200. A failed run can also be HTTP 200 with `data.status` of `failed`.

```json
{
  "data": {
    "runId": "run_123",
    "workflowId": "wf_keyword",
    "status": "completed",
    "output": {
      "primary": [
        {
          "keyword": "best crm for agencies",
          "volume": 1600,
          "difficulty": 28,
          "cpc": 11.5,
          "alignment": 9,
          "reason": "Names the buyer and the commercial intent."
        },
        {
          "keyword": "simple crm software",
          "volume": 2400,
          "difficulty": 33,
          "cpc": 9.8,
          "alignment": 8,
          "reason": "Matches the simple-pipeline positioning."
        }
      ],
      "secondary": [
        {
          "keyword": "crm for small business",
          "volume": 12100,
          "difficulty": 54,
          "cpc": 14.2,
          "alignment": 7,
          "reason": "Right buyer size, broader than agencies."
        }
      ],
      "verdict": "good",
      "verdictReason": "Two primaries match agency buyers and stay easy enough to rank. The head term was left off because it is broad and difficult."
    },
    "blockOutputs": null,
    "error": null,
    "startedAt": "2026-12-17T10:00:00.000Z",
    "endedAt": "2026-12-17T10:00:28.000Z",
    "durationMs": 28000,
    "executionTimeoutSeconds": 300
  }
}
```

Same wait as v1. Nothing arrives for 28 seconds. The caller reads `data.output.primary`, not `output.primary`.

### Async, then poll

```json
{
  "input": {
    "seed": "crm software",
    "intent": "commercial",
    "client": "Northline",
    "brand": "CRM for small agencies in the US. Simple pipeline, not enterprise."
  },
  "async": true
}
```

HTTP 202. This is a receipt, not a result. It does not say which block is running.

```json
{
  "data": {
    "runId": "run_123",
    "statusUrl": "https://app.example.com/api/v2/workflows/wf_keyword/runs/run_123",
    "executionTimeoutSeconds": 300
  }
}
```

Poll `statusUrl` until `data.status` is `completed`. The finished poll is the same `data` object as the one-shot response above, including `data.output`. A poll in the middle can say the run is still queued or running. It still does not say "SERP done" or "Semrush done", and it does not stream the agent's JSON.

`stream: true` and `async: true` cannot be combined.

### Stream, token chunks

`POST /api/v2/workflows/wf_keyword/execute` with `"stream": true`. The response is `text/event-stream`. v2 passes these frames through as the executor wrote them. Each frame is not wrapped in `{ "data": ... }`. That wrapper belongs to the JSON and NDJSON responses below. There is still no frame for Semrush, the SERP, or any block before the shortlist.

```json
{
  "input": {
    "seed": "crm software",
    "intent": "commercial",
    "client": "Northline",
    "brand": "CRM for small agencies in the US. Simple pipeline, not enterprise."
  },
  "stream": true
}
```

```text
data: {"blockId":"b_shortlist","chunk":"{"}

data: {"blockId":"b_shortlist","chunk":"\"primary\":[{"}

data: {"blockId":"b_shortlist","chunk":"\"keyword\":\"best crm for agencies\",\"volume\":1600,\"difficulty\":28,\"cpc\":11.5,\"alignment\":9,\"reason\":\"Names the buyer and the commercial intent.\""}

data: {"blockId":"b_shortlist","chunk":"},{"}

data: {"blockId":"b_shortlist","chunk":"\"keyword\":\"simple crm software\",\"volume\":2400,\"difficulty\":33,\"cpc\":9.8,\"alignment\":8,\"reason\":\"Matches the simple-pipeline positioning.\""}

data: {"blockId":"b_shortlist","chunk":"}],\"secondary\":[{"}

data: {"blockId":"b_shortlist","chunk":"\"keyword\":\"crm for small business\",\"volume\":12100,\"difficulty\":54,\"cpc\":14.2,\"alignment\":7,\"reason\":\"Right buyer size, broader than agencies.\""}

data: {"blockId":"b_shortlist","chunk":"}],\"verdict\":\"good\",\"verdictReason\":\"Two primaries match agency buyers and stay easy enough to rank. The head term was left off because it is broad and difficult.\"}"}

data: {"event":"final","data":{"success":true,"executionId":"exec_123","output":{"primary":[{"keyword":"best crm for agencies","volume":1600,"difficulty":28,"cpc":11.5,"alignment":9,"reason":"Names the buyer and the commercial intent."},{"keyword":"simple crm software","volume":2400,"difficulty":33,"cpc":9.8,"alignment":8,"reason":"Matches the simple-pipeline positioning."}],"secondary":[{"keyword":"crm for small business","volume":12100,"difficulty":54,"cpc":14.2,"alignment":7,"reason":"Right buyer size, broader than agencies."}],"verdict":"good","verdictReason":"Two primaries match agency buyers and stay easy enough to rank. The head term was left off because it is broad and difficult."}}}

data: [DONE]
```

The `data` inside the `final` frame is the v1 result: `success`, `executionId`, and `output`. It is not the v2 run object. There is no `runId`, no `status`, and no `blockOutputs` on these frames. Joining the `chunk` values gives the shortlist JSON as a string. The page still has to wait until `final` to bind `output.primary`.

### Stream, the v2 `data` object

A different call, and not token chunks. Leave `stream` off and send `Accept: application/x-ndjson`. v2 then writes newline-delimited JSON. The body is the same sync run as the one-shot response. While that run is open, the only lines are heartbeats. When it finishes, one `final` line carries the whole v2 object under `data`.

```json
{
  "input": {
    "seed": "crm software",
    "intent": "commercial",
    "client": "Northline",
    "brand": "CRM for small agencies in the US. Simple pipeline, not enterprise."
  }
}
```

```text
{"type":"heartbeat","timestamp":"2026-12-17T10:00:00.000Z"}

{"type":"heartbeat","timestamp":"2026-12-17T10:00:15.000Z"}

{"type":"final","data":{"runId":"run_123","workflowId":"wf_keyword","status":"completed","output":{"primary":[{"keyword":"best crm for agencies","volume":1600,"difficulty":28,"cpc":11.5,"alignment":9,"reason":"Names the buyer and the commercial intent."},{"keyword":"simple crm software","volume":2400,"difficulty":33,"cpc":9.8,"alignment":8,"reason":"Matches the simple-pipeline positioning."}],"secondary":[{"keyword":"crm for small business","volume":12100,"difficulty":54,"cpc":14.2,"alignment":7,"reason":"Right buyer size, broader than agencies."}],"verdict":"good","verdictReason":"Two primaries match agency buyers and stay easy enough to rank. The head term was left off because it is broad and difficult."},"blockOutputs":null,"error":null,"startedAt":"2026-12-17T10:00:00.000Z","endedAt":"2026-12-17T10:00:28.000Z","durationMs":28000,"executionTimeoutSeconds":300}}
```

Read `data.output` on that last line. The heartbeats do not name the current block, and the shortlist does not arrive keyword by keyword. This call cannot be combined with `"stream": true`.

### If you also ask for the earlier blocks

This is allowed on v2, and it is the expensive version. `data.output` stays the shortlist. The other bodies are copied in full onto `data.blockOutputs`, and they arrive only when the run ends. A live page still has nothing to draw for those 28 seconds, and the response is now the whole research, not just the shortlist.

```json
{
  "input": {
    "seed": "crm software",
    "intent": "commercial",
    "client": "Northline",
    "brand": "CRM for small agencies in the US. Simple pipeline, not enterprise."
  },
  "selectedOutputs": [
    "Query variants",
    "SERP",
    "Scored pages",
    "Semrush pool",
    "Ranked pool"
  ]
}
```

```json
{
  "data": {
    "runId": "run_123",
    "workflowId": "wf_keyword",
    "status": "completed",
    "output": {
      "primary": [
        {
          "keyword": "best crm for agencies",
          "volume": 1600,
          "difficulty": 28,
          "cpc": 11.5,
          "alignment": 9,
          "reason": "Names the buyer and the commercial intent."
        },
        {
          "keyword": "simple crm software",
          "volume": 2400,
          "difficulty": 33,
          "cpc": 9.8,
          "alignment": 8,
          "reason": "Matches the simple-pipeline positioning."
        }
      ],
      "secondary": [
        {
          "keyword": "crm for small business",
          "volume": 12100,
          "difficulty": 54,
          "cpc": 14.2,
          "alignment": 7,
          "reason": "Right buyer size, broader than agencies."
        }
      ],
      "verdict": "good",
      "verdictReason": "Two primaries match agency buyers and stay easy enough to rank. The head term was left off because it is broad and difficult."
    },
    "blockOutputs": {
      "Query variants": {
        "queries": [
          "crm software",
          "crm software for small business",
          "best crm for agencies",
          "simple crm pipeline software"
        ]
      },
      "SERP": {
        "results": [
          {
            "query": "crm software",
            "title": "Best CRM Software of 2026",
            "url": "https://example.com/best-crm"
          },
          {
            "query": "best crm for agencies",
            "title": "Agency CRM Comparison",
            "url": "https://example.com/agency-crm"
          }
        ]
      },
      "Scored pages": {
        "pages": [
          {
            "url": "https://example.com/best-crm",
            "score": 8,
            "reason": "Commercial roundup of small-team CRMs."
          },
          {
            "url": "https://example.com/agency-crm",
            "score": 9,
            "reason": "Written for agencies, matches the brand."
          }
        ]
      },
      "Semrush pool": {
        "keywords": [
          { "keyword": "crm software", "volume": 40500, "difficulty": 72, "cpc": 18.4 },
          { "keyword": "crm for small business", "volume": 12100, "difficulty": 54, "cpc": 14.2 },
          { "keyword": "best crm for agencies", "volume": 1600, "difficulty": 28, "cpc": 11.5 },
          { "keyword": "simple crm software", "volume": 2400, "difficulty": 33, "cpc": 9.8 }
        ]
      },
      "Ranked pool": {
        "ranked": [
          {
            "keyword": "best crm for agencies",
            "volume": 1600,
            "difficulty": 28,
            "cpc": 11.5,
            "alignment": 9,
            "reason": "Names the buyer and the commercial intent."
          },
          {
            "keyword": "simple crm software",
            "volume": 2400,
            "difficulty": 33,
            "cpc": 9.8,
            "alignment": 8,
            "reason": "Matches the simple-pipeline positioning."
          },
          {
            "keyword": "crm for small business",
            "volume": 12100,
            "difficulty": 54,
            "cpc": 14.2,
            "alignment": 7,
            "reason": "Right buyer size, broader than agencies."
          },
          {
            "keyword": "crm software",
            "volume": 40500,
            "difficulty": 72,
            "cpc": 18.4,
            "alignment": 4,
            "reason": "High volume, too broad and too hard."
          }
        ]
      }
    },
    "error": null,
    "startedAt": "2026-12-17T10:00:00.000Z",
    "endedAt": "2026-12-17T10:00:28.000Z",
    "durationMs": 28000,
    "executionTimeoutSeconds": 300
  }
}
```

On a real SERP those page bodies are much larger than the two rows above. That is the payload a loader does not need.

## 3. Proposed

Same v1 URL as section 1. The saved curl sets `stream: true` and `includeSteps: true`. It does not set `selectedOutputs`. `includeSteps` does not exist yet. `chunk` and `final` do.

```json
{
  "input": {
    "seed": "crm software",
    "intent": "commercial",
    "client": "Northline",
    "brand": "CRM for small agencies in the US. Simple pipeline, not enterprise."
  },
  "stream": true,
  "includeSteps": true
}
```

### Frames on the wire

Each earlier block sends two small frames, start and done. No queries, no URLs, no Semrush rows. The shortlist block is not a step. Its value is the `chunk` text and then `final`.

```text
data: {"event":"step","stepId":"variants","blockId":"b_variants","name":"Query variants","kind":"block","phase":"start","index":0}

data: {"event":"step","stepId":"variants","blockId":"b_variants","name":"Query variants","kind":"block","phase":"done","index":0}

data: {"event":"step","stepId":"serp","blockId":"b_serp","name":"SERP","kind":"block","phase":"start","index":1}

data: {"event":"step","stepId":"serp","blockId":"b_serp","name":"SERP","kind":"block","phase":"done","index":1}

data: {"event":"step","stepId":"pages","blockId":"b_pages","name":"Scored pages","kind":"block","phase":"start","index":2}

data: {"event":"step","stepId":"pages","blockId":"b_pages","name":"Scored pages","kind":"block","phase":"done","index":2}

data: {"event":"step","stepId":"semrush","blockId":"b_semrush","name":"Semrush pool","kind":"block","phase":"start","index":3}

data: {"event":"step","stepId":"semrush","blockId":"b_semrush","name":"Semrush pool","kind":"block","phase":"done","index":3}

data: {"event":"step","stepId":"alignment","blockId":"b_alignment","name":"Alignment","kind":"block","phase":"start","index":4}

data: {"event":"step","stepId":"alignment","blockId":"b_alignment","name":"Alignment","kind":"block","phase":"done","index":4}

data: {"event":"step","stepId":"ranked","blockId":"b_ranked","name":"Ranked pool","kind":"block","phase":"start","index":5}

data: {"event":"step","stepId":"ranked","blockId":"b_ranked","name":"Ranked pool","kind":"block","phase":"done","index":5}

data: {"blockId":"b_shortlist","chunk":"{"}

data: {"blockId":"b_shortlist","chunk":"\"primary\":[{"}

data: {"blockId":"b_shortlist","chunk":"\"keyword\":\"best crm for agencies\",\"volume\":1600,\"difficulty\":28,\"cpc\":11.5,\"alignment\":9,\"reason\":\"Names the buyer and the commercial intent.\""}

data: {"blockId":"b_shortlist","chunk":"}]}"}

data: {"blockId":"b_shortlist","chunk":",\"secondary\":[{"}

data: {"blockId":"b_shortlist","chunk":"\"keyword\":\"crm for small business\",\"volume\":12100,\"difficulty\":54,\"cpc\":14.2,\"alignment\":7,\"reason\":\"Right buyer size, broader than agencies.\""}

data: {"blockId":"b_shortlist","chunk":"}],\"verdict\":\"good\",\"verdictReason\":\"Two primaries match agency buyers and stay easy enough to rank. The head term was left off because it is broad and difficult.\"}"}

data: {"event":"final","data":{"success":true,"executionId":"exec_123","output":{"primary":[{"keyword":"best crm for agencies","volume":1600,"difficulty":28,"cpc":11.5,"alignment":9,"reason":"Names the buyer and the commercial intent."},{"keyword":"simple crm software","volume":2400,"difficulty":33,"cpc":9.8,"alignment":8,"reason":"Matches the simple-pipeline positioning."}],"secondary":[{"keyword":"crm for small business","volume":12100,"difficulty":54,"cpc":14.2,"alignment":7,"reason":"Right buyer size, broader than agencies."}],"verdict":"good","verdictReason":"Two primaries match agency buyers and stay easy enough to rank. The head term was left off because it is broad and difficult."}}}

data: [DONE]
```

The `chunk` frames are the same v1 frames. The difference is the `step` frames in front of them, and the page parsing the chunk text as it grows.

### What the page holds after Semrush finishes

The API never sent this object. The browser built it from the `step` frames so far. The shortlist has not started, so `live` and `output` are empty. The timeline can already show six rows, with Semrush just flipped to done.

```json
{
  "steps": [
    { "title": "Query variants", "status": "done" },
    { "title": "SERP", "status": "done" },
    { "title": "Scored pages", "status": "done" },
    { "title": "Semrush pool", "status": "done" },
    { "title": "Alignment", "status": "pending" },
    { "title": "Ranked pool", "status": "pending" }
  ],
  "live": null,
  "output": null
}
```

### What the page holds while the agent is mid-JSON

The chunks so far parse as a `primary` array with one row. `secondary` is not in the text yet, so the secondary table is empty. The main tables read `live` because `output` is still null.

```json
{
  "steps": [
    { "title": "Query variants", "status": "done" },
    { "title": "SERP", "status": "done" },
    { "title": "Scored pages", "status": "done" },
    { "title": "Semrush pool", "status": "done" },
    { "title": "Alignment", "status": "done" },
    { "title": "Ranked pool", "status": "done" }
  ],
  "live": {
    "primary": [
      {
        "keyword": "best crm for agencies",
        "volume": 1600,
        "difficulty": 28,
        "cpc": 11.5,
        "alignment": 9,
        "reason": "Names the buyer and the commercial intent."
      }
    ]
  },
  "output": null
}
```

### What the page holds after `final`

`output` is the v1 shortlist. The tables switch to it. `steps` stays. Semrush rows, SERP titles, and the ranked pool are not in this object.

```json
{
  "steps": [
    { "title": "Query variants", "status": "done" },
    { "title": "SERP", "status": "done" },
    { "title": "Scored pages", "status": "done" },
    { "title": "Semrush pool", "status": "done" },
    { "title": "Alignment", "status": "done" },
    { "title": "Ranked pool", "status": "done" }
  ],
  "live": {
    "primary": [
      {
        "keyword": "best crm for agencies",
        "volume": 1600,
        "difficulty": 28,
        "cpc": 11.5,
        "alignment": 9,
        "reason": "Names the buyer and the commercial intent."
      },
      {
        "keyword": "simple crm software",
        "volume": 2400,
        "difficulty": 33,
        "cpc": 9.8,
        "alignment": 8,
        "reason": "Matches the simple-pipeline positioning."
      }
    ],
    "secondary": [
      {
        "keyword": "crm for small business",
        "volume": 12100,
        "difficulty": 54,
        "cpc": 14.2,
        "alignment": 7,
        "reason": "Right buyer size, broader than agencies."
      }
    ],
    "verdict": "good",
    "verdictReason": "Two primaries match agency buyers and stay easy enough to rank. The head term was left off because it is broad and difficult."
  },
  "output": {
    "primary": [
      {
        "keyword": "best crm for agencies",
        "volume": 1600,
        "difficulty": 28,
        "cpc": 11.5,
        "alignment": 9,
        "reason": "Names the buyer and the commercial intent."
      },
      {
        "keyword": "simple crm software",
        "volume": 2400,
        "difficulty": 33,
        "cpc": 9.8,
        "alignment": 8,
        "reason": "Matches the simple-pipeline positioning."
      }
    ],
    "secondary": [
      {
        "keyword": "crm for small business",
        "volume": 12100,
        "difficulty": 54,
        "cpc": 14.2,
        "alignment": 7,
        "reason": "Right buyer size, broader than agencies."
      }
    ],
    "verdict": "good",
    "verdictReason": "Two primaries match agency buyers and stay easy enough to rank. The head term was left off because it is broad and difficult."
  }
}
```

## Side by side for this run

| Moment | v1 one-shot | v1 or v2 stream | v2 with `selectedOutputs` | Proposed |
|---|---|---|---|---|
| Semrush just finished | Connection still open. No body yet. | No frame for Semrush. | No body yet. | `{ "event": "step", "name": "Semrush pool", "phase": "done" }` |
| Agent has written the first keyword | No body yet. | `chunk` text, unparsed. Page waits. | No body yet. | `live.primary` has that one row. Tables show it. |
| Run finished | `output` is the shortlist. | `final.data.output` is the shortlist. | `data.output` is the shortlist, and `data.blockOutputs` holds every earlier body. | `output` is the shortlist. `steps` is the timeline. Earlier bodies were never sent. |

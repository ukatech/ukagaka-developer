#!/usr/bin/env node
// MCP server for the gpt-image-2.6 family (OpenAI Images API: generations / edits).
//   flare    = gpt-image-2.6-flare    (fast, iterative work; default)
//   sunburst = gpt-image-2.6-sunburst (slower and costlier, best for final deliverables)
// The model can be chosen per call (`model` argument) or as the saved default (`configure`).
//
// API key resolution order:
//   1. env OPENAI_API_KEY / GPT_IMAGE_API_KEY
//   2. saved config file (written by the `configure` tool or `node server.mjs --set-key`)
//
// Config file: %APPDATA%\gpt-image-flare-mcp\config.json (Windows)
//              ~/.config/gpt-image-flare-mcp/config.json (others)

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const DEFAULT_MODEL = "gpt-image-2.6-flare";
const MODEL_ALIASES = {
  flare: "gpt-image-2.6-flare",
  sunburst: "gpt-image-2.6-sunburst",
  sunbirst: "gpt-image-2.6-sunburst", // common misspelling
};

// "flare" / "sunburst" -> full model ID. Anything else is passed through as-is.
function resolveModel(name) {
  const t = (name || "").trim();
  return MODEL_ALIASES[t.toLowerCase()] || t;
}

// gpt-image-2.6 family: input_fidelity must be omitted for edits.
function isGen26(model) {
  return /^gpt-image-2\.6/.test(model);
}

const DEFAULT_BASE_URL = "https://api.openai.com/v1";
const REQUEST_TIMEOUT_MS = 10 * 60 * 1000;
const INLINE_IMAGE_MAX_BYTES = 3 * 1024 * 1024;

// ---------- config ----------

const CONFIG_DIR =
  process.platform === "win32"
    ? path.join(process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming"), "gpt-image-flare-mcp")
    : path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config"), "gpt-image-flare-mcp");
const CONFIG_FILE = path.join(CONFIG_DIR, "config.json");

function loadConfig() {
  try {
    return JSON.parse(fs.readFileSync(CONFIG_FILE, "utf8"));
  } catch {
    return {};
  }
}

function saveConfig(cfg) {
  fs.mkdirSync(CONFIG_DIR, { recursive: true });
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(cfg, null, 2), { encoding: "utf8", mode: 0o600 });
}

function getApiKey() {
  return process.env.GPT_IMAGE_API_KEY || process.env.OPENAI_API_KEY || loadConfig().api_key || "";
}

function maskKey(k) {
  if (!k) return "(未設定)";
  return k.length <= 10 ? "****" : `${k.slice(0, 5)}…${k.slice(-4)}`;
}

function getSettings() {
  const cfg = loadConfig();
  return {
    baseUrl: (process.env.GPT_IMAGE_BASE_URL || cfg.base_url || DEFAULT_BASE_URL).replace(/\/+$/, ""),
    model: resolveModel(process.env.GPT_IMAGE_MODEL || cfg.model || DEFAULT_MODEL),
    outputDir:
      process.env.GPT_IMAGE_OUTPUT_DIR ||
      cfg.output_dir ||
      path.join(os.homedir(), "Pictures", "gpt-image-flare"),
  };
}

// ---------- CLI: --set-key ----------

if (process.argv.includes("--set-key") || process.argv.includes("--status")) {
  if (process.argv.includes("--status")) {
    const s = getSettings();
    console.log(`config file : ${CONFIG_FILE}`);
    console.log(`api key     : ${maskKey(getApiKey())}`);
    console.log(`base url    : ${s.baseUrl}`);
    console.log(`model       : ${s.model}`);
    console.log(`output dir  : ${s.outputDir}`);
    process.exit(0);
  }
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl.question("API key: ", (answer) => {
    rl.close();
    const key = answer.trim();
    if (!key) {
      console.error("空のキーは保存しません。");
      process.exit(1);
    }
    saveConfig({ ...loadConfig(), api_key: key });
    console.log(`保存しました: ${CONFIG_FILE} (${maskKey(key)})`);
    process.exit(0);
  });
}

// ---------- helpers ----------

const MIME = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

function expandPath(p) {
  if (p.startsWith("~")) return path.join(os.homedir(), p.slice(1));
  return path.resolve(p);
}

function fileToBlob(p) {
  const full = expandPath(p);
  if (!fs.existsSync(full)) throw new Error(`ファイルが見つかりません: ${full}`);
  const ext = path.extname(full).toLowerCase();
  const mime = MIME[ext];
  if (!mime) throw new Error(`未対応の画像形式です (png/jpg/webp/gif のみ): ${full}`);
  return { blob: new Blob([fs.readFileSync(full)], { type: mime }), name: path.basename(full) };
}

function extFor(format) {
  if (format === "jpeg" || format === "jpg") return "jpg";
  if (["png", "webp", "gif", "svg"].includes(format)) return format;
  return "png";
}

function mimeFor(ext) {
  return { png: "image/png", jpg: "image/jpeg", webp: "image/webp", gif: "image/gif" }[ext];
}

function timestamp() {
  return new Date().toISOString().replace(/[-:]/g, "").replace(/\..+/, "").replace("T", "-");
}

async function apiCall(endpoint, { json, form }) {
  const key = getApiKey();
  if (!key) {
    throw new Error(
      "API キーが未設定です。`configure` ツールで api_key を保存するか、ターミナルで `node " +
        `"${process.argv[1]}" --set-key` +
        "` を実行してください。"
    );
  }
  const { baseUrl } = getSettings();
  const headers = { Authorization: `Bearer ${key}` };
  let body;
  if (json) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(json);
  } else {
    body = form;
  }
  const res = await fetch(`${baseUrl}${endpoint}`, {
    method: "POST",
    headers,
    body,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = null;
  }
  if (!res.ok) {
    const msg = data?.error?.message || text.slice(0, 500) || res.statusText;
    throw new Error(`API エラー (HTTP ${res.status}): ${msg}`);
  }
  if (!data) throw new Error(`API 応答を JSON として解釈できません: ${text.slice(0, 300)}`);
  return data;
}

async function saveResults(data, { format, outputDir, prefix }) {
  const settings = getSettings();
  const dir = expandPath(outputDir || settings.outputDir);
  fs.mkdirSync(dir, { recursive: true });
  // The response's own output_format is authoritative; fall back to what was requested.
  const ext = extFor(data.output_format || format);
  const stamp = timestamp();
  const items = Array.isArray(data.data) ? data.data : [];
  if (!items.length) throw new Error(`画像が返ってきませんでした: ${JSON.stringify(data).slice(0, 500)}`);

  const files = [];
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    let buf;
    if (it.b64_json) {
      buf = Buffer.from(it.b64_json, "base64");
    } else if (it.url) {
      const r = await fetch(it.url, { signal: AbortSignal.timeout(120000) });
      if (!r.ok) throw new Error(`画像のダウンロードに失敗 (HTTP ${r.status}): ${it.url}`);
      buf = Buffer.from(await r.arrayBuffer());
    } else {
      throw new Error(`b64_json も url もない結果です: ${JSON.stringify(it).slice(0, 300)}`);
    }
    const name = `${prefix || "image"}-${stamp}${items.length > 1 ? `-${i + 1}` : ""}.${ext}`;
    const file = path.join(dir, name);
    fs.writeFileSync(file, buf);
    files.push({ file, buf, revised_prompt: it.revised_prompt });
  }
  return { files, ext };
}

// Does the encoded image carry an alpha channel? true / false, or null if it cannot be told.
function hasAlpha(buf, ext) {
  try {
    if (ext === "png") {
      if (buf.length < 33 || buf.readUInt32BE(0) !== 0x89504e47) return null;
      const colorType = buf[25];
      if (colorType === 4 || colorType === 6) return true;
      return buf.includes(Buffer.from("tRNS")); // palette / gray + transparency chunk
    }
    if (ext === "webp") {
      if (buf.length < 30 || buf.toString("latin1", 0, 4) !== "RIFF") return null;
      const fourcc = buf.toString("latin1", 12, 16);
      if (fourcc === "VP8X") return (buf[20] & 0x10) !== 0;
      if (fourcc === "VP8L") return ((buf[24] >> 4) & 1) === 1; // alpha_is_used bit
      return false; // plain lossy VP8: no alpha
    }
  } catch {
    // fall through
  }
  return null;
}

function buildResult(files, data, { returnImage, ext, model, requested, notes }) {
  const lines = [`生成した画像を保存しました (model: ${model}):`];
  for (const f of files) lines.push(`- ${f.file} (${(f.buf.length / 1024).toFixed(0)} KB)`);

  // What the API actually used (may differ from what was requested).
  const eff = [];
  for (const k of ["size", "quality", "background", "output_format"]) {
    if (data[k] !== undefined) eff.push(`${k}=${data[k]}`);
  }
  if (eff.length) lines.push("", `実際の設定: ${eff.join(", ")}`);

  if (requested?.background === "transparent" && (ext === "png" || ext === "webp")) {
    const alphas = files.map((f) => hasAlpha(f.buf, ext));
    if (alphas.some((a) => a === false)) {
      lines.push("警告: background=transparent を指定しましたが、アルファチャンネルのない画像が含まれています。");
    }
  }
  if (ext === "svg") {
    lines.push("注意: SVG は Web に埋め込む前に <script>・外部URL・foreignObject・イベント属性などを除去(サニタイズ)すること。");
  }
  for (const n of notes || []) lines.push(`注: ${n}`);

  const rp = files.map((f) => f.revised_prompt).filter(Boolean);
  if (rp.length) lines.push("", `revised_prompt: ${rp.join(" / ")}`);
  if (data.usage) lines.push("", `usage: ${JSON.stringify(data.usage)}`);
  if (data.svg_usage) lines.push(`svg_usage: ${JSON.stringify(data.svg_usage)}`);

  const content = [{ type: "text", text: lines.join("\n") }];
  const mime = mimeFor(ext);
  if (returnImage && mime) {
    for (const f of files) {
      if (f.buf.length <= INLINE_IMAGE_MAX_BYTES) {
        content.push({ type: "image", data: f.buf.toString("base64"), mimeType: mime });
      }
    }
  } else if (returnImage && ext === "svg") {
    // SVG cannot be embedded as an image block; show the head of the XML instead.
    for (const f of files) {
      const head = f.buf.toString("utf8").slice(0, 600);
      content.push({ type: "text", text: `SVG 冒頭:\n${head}${f.buf.length > 600 ? "\n…" : ""}` });
    }
  }
  return { content };
}

function errResult(e) {
  return { isError: true, content: [{ type: "text", text: String(e?.message || e) }] };
}

// ---------- shared schema ----------

const MODEL_GUIDE =
  "モデル選択: 'flare'(既定。速い。プレビュー・ラフ案・プロンプト探索・大量試行・対話的な編集向け) / " +
  "'sunburst'(高価で遅いが高品質。最終成果物・細かな文字・複雑な構図・商品形状・編集の一貫性が必要なとき向け)。" +
  "迷ったら flare で試し、文字精度や採用率が足りなければ同じ設定のまま sunburst に替えて比較する。";

const commonShape = {
  prompt: z.string().min(1).max(32000).describe("画像の内容(生成)または変更内容(編集)の指示(最大32,000文字)"),
  model: z
    .string()
    .optional()
    .describe(
      "使用モデル。'flare' または 'sunburst'(別名。正式ID gpt-image-2.6-flare / gpt-image-2.6-sunburst も可)。" +
        "省略時は configure で保存した既定(初期値 flare)"
    ),
  size: z
    .string()
    .optional()
    .describe(
      '画像サイズ。標準: "1024x1024"(正方形), "1536x1024"(横長), "1024x1536"(縦長), "auto"。' +
        'カスタムは幅・高さとも16の倍数で縦横比 1:3〜3:1(例 "1536x864")。省略時は API の既定値'
    ),
  quality: z
    .enum(["auto", "low", "medium", "high", "xhigh", "max"])
    .optional()
    .describe(
      "描画の細かさ(質感・小さな文字・細い線)。low が最速。xhigh/max はアカウントや API の提供状況によりエラーになることがある。" +
        "配置は合っているが文字が読めない→quality を上げる"
    ),
  complexity: z
    .enum(["low", "medium", "high"])
    .optional()
    .describe(
      "構図・要素関係の計画量。省略時は API 既定(high)。low=局所編集・背景色変更など / medium=商品写真・一般的なイラスト / " +
        "high=複雑な構図・図解・密な文字。高いほど遅く、局所編集では元画像から離れやすい。要素の配置が間違っている→complexity を上げる"
    ),
  output_format: z
    .enum(["png", "jpeg", "webp", "gif", "svg"])
    .optional()
    .describe("出力形式。gif/svg は generate_image のみ。省略時は png。透過素材は png/webp(svg も可)"),
  output_compression: z
    .number()
    .int()
    .min(0)
    .max(100)
    .optional()
    .describe("jpeg/webp 専用の品質値 0-100(既定100)。png/svg/gif とは併用不可"),
  background: z
    .enum(["transparent", "opaque", "auto"])
    .optional()
    .describe("背景。transparent は png/webp/svg で有効(プロンプトの『透明背景』だけでなくこの指定も必要)"),
  moderation: z.enum(["auto", "low"]).optional().describe("モデレーション強度(low は制限が緩いだけでフィルタ無効ではない)"),
  n: z.number().int().min(1).max(10).optional().describe("生成枚数 1-10(svg は 1 固定)。ラフ出しは low/medium + n=4 が有効"),
  dry_run: z
    .boolean()
    .optional()
    .describe("true なら API を呼ばず、検証済みのリクエスト内容だけ返す(課金なし。パラメータ確認用)"),
  output_dir: z.string().optional().describe("保存先フォルダ。省略時は設定済みの既定フォルダ"),
  filename_prefix: z.string().optional().describe("保存ファイル名の接頭辞(既定 image)"),
  return_image: z
    .boolean()
    .optional()
    .describe("生成画像を応答に埋め込んで Claude が確認できるようにする(既定 true。3MB 超は埋め込まない)"),
  extra_params: z
    .record(z.string(), z.unknown())
    .optional()
    .describe("上記以外の API パラメータをそのまま渡す(例: safety_identifier)。入れ子のオブジェクトも可"),
};

// GIF / SVG options exist on the generations endpoint only.
const generateOnlyShape = {
  frame_count: z.number().int().min(2).max(16).optional().describe("GIF のフレーム数 2-16(既定9)。output_format=gif のみ"),
  frame_duration_ms: z
    .number()
    .int()
    .min(10)
    .max(655350)
    .optional()
    .describe("GIF の1フレームの表示時間(ms。既定200、10ms刻みに丸め)。output_format=gif のみ"),
  svg_model: z
    .string()
    .optional()
    .describe("SVG を作る側のモデル(プロジェクトで『SVG model selection』が有効な場合のみ。通常は省略)"),
  svg_reasoning_effort: z
    .string()
    .optional()
    .describe("SVG コード生成の推論量(例 low/medium/high。svg.reasoning.effort。通常は省略)。complexity とは別の制御"),
};

const PARAM_KEYS = [
  "size",
  "quality",
  "complexity",
  "output_format",
  "output_compression",
  "background",
  "moderation",
  "n",
  "frame_count",
  "frame_duration_ms",
];

function collectParams(args) {
  const p = {};
  for (const k of PARAM_KEYS) if (args[k] !== undefined) p[k] = args[k];
  if (args.svg_model !== undefined || args.svg_reasoning_effort !== undefined) {
    const svg = {};
    if (args.svg_model !== undefined) svg.model = args.svg_model;
    if (args.svg_reasoning_effort !== undefined) svg.reasoning = { effort: args.svg_reasoning_effort };
    p.svg = svg;
  }
  if (args.extra_params) Object.assign(p, args.extra_params);
  return p;
}

// Reject combinations the API is documented to refuse, before spending a round trip.
function validateParams(p, { edit }) {
  const fmt = p.output_format || "png";
  if (edit && (fmt === "gif" || fmt === "svg")) {
    throw new Error("edit_image は gif/svg 出力に対応していません(generate_image を使用)。");
  }
  if (p.output_compression !== undefined && fmt !== "jpeg" && fmt !== "webp") {
    throw new Error(`output_compression は jpeg/webp 専用です(output_format=${fmt})。`);
  }
  if (p.background === "transparent" && fmt === "jpeg") {
    throw new Error("transparent 背景は jpeg では使えません。png / webp / svg を指定してください。");
  }
  if (fmt === "svg" && p.n !== undefined && p.n !== 1) {
    throw new Error("svg 出力は n=1 のみです。");
  }
  if ((p.frame_count !== undefined || p.frame_duration_ms !== undefined) && fmt !== "gif") {
    throw new Error("frame_count / frame_duration_ms は output_format=gif のときだけ指定できます。");
  }
  if (p.svg !== undefined && fmt !== "svg") {
    throw new Error("svg_model / svg_reasoning_effort は output_format=svg のときだけ指定できます。");
  }
}

function dryRunResult(endpoint, payload, files, notes) {
  const lines = ["dry_run: API は呼んでいません。送信予定の内容:", `POST ${endpoint}`, JSON.stringify(payload, null, 2)];
  if (files?.length) lines.push("添付ファイル:", ...files.map((f) => `- ${f}`));
  for (const n of notes || []) lines.push(`注: ${n}`);
  return { content: [{ type: "text", text: lines.join("\n") }] };
}

// ---------- server ----------

async function main() {
  const server = new McpServer({ name: "gpt-image-flare", version: "1.1.0" });

  server.registerTool(
    "configure",
    {
      title: "設定 / API キー保存",
      description:
        "API キー等を保存、または現在の設定を確認する。api_key を渡すと設定ファイルに保存され、以後は再入力不要。引数なしで呼ぶと現在の状態(キーはマスク表示)を返す。",
      inputSchema: {
        api_key: z.string().optional().describe("保存する API キー"),
        base_url: z.string().optional().describe('API のベース URL(既定 https://api.openai.com/v1)。空文字で既定に戻す'),
        model: z
          .string()
          .optional()
          .describe(
            `既定で使うモデル。'flare' / 'sunburst'(別名)または正式ID(既定 ${DEFAULT_MODEL})。空文字で既定に戻す。` +
              "各呼び出しの model 引数で上書きできる"
          ),
        output_dir: z.string().optional().describe("画像の既定保存先。空文字で既定に戻す"),
        clear_api_key: z.boolean().optional().describe("true で保存済みキーを削除"),
      },
    },
    async (a) => {
      try {
        const cfg = loadConfig();
        const changed = [];
        if (a.api_key !== undefined && a.api_key.trim()) {
          cfg.api_key = a.api_key.trim();
          changed.push("api_key");
        }
        if (a.clear_api_key) {
          delete cfg.api_key;
          changed.push("api_key(削除)");
        }
        for (const k of ["base_url", "model", "output_dir"]) {
          if (a[k] !== undefined) {
            if (a[k].trim()) cfg[k] = k === "model" ? resolveModel(a[k]) : a[k].trim();
            else delete cfg[k];
            changed.push(k);
          }
        }
        if (changed.length) saveConfig(cfg);
        const s = getSettings();
        const envKey = process.env.GPT_IMAGE_API_KEY || process.env.OPENAI_API_KEY;
        return {
          content: [
            {
              type: "text",
              text: [
                changed.length ? `更新: ${changed.join(", ")}` : "現在の設定:",
                `api key    : ${maskKey(getApiKey())}${envKey ? " (環境変数が優先されています)" : ""}`,
                `base url   : ${s.baseUrl}`,
                `model      : ${s.model}${process.env.GPT_IMAGE_MODEL ? " (環境変数が優先されています)" : ""}`,
                `output dir : ${s.outputDir}`,
                `config file: ${CONFIG_FILE}`,
                `使えるモデル別名: ${Object.entries(MODEL_ALIASES)
                  .filter(([k]) => k !== "sunbirst")
                  .map(([k, v]) => `${k}=${v}`)
                  .join(", ")}`,
              ].join("\n"),
            },
          ],
        };
      } catch (e) {
        return errResult(e);
      }
    }
  );

  server.registerTool(
    "generate_image",
    {
      title: "画像生成 (text-to-image)",
      description:
        "gpt-image-2.6 系(flare / sunburst)でテキストから画像を生成し、ファイルに保存する。" +
        "gif(アニメ。frame_count / frame_duration_ms)・svg(ロゴ/アイコン向け。n=1)出力も可能。" +
        MODEL_GUIDE,
      inputSchema: { ...commonShape, ...generateOnlyShape },
    },
    async (a) => {
      try {
        const model = a.model ? resolveModel(a.model) : getSettings().model;
        const params = collectParams(a);
        validateParams(params, { edit: false });
        const payload = { model, prompt: a.prompt, ...params };
        if (a.dry_run) return dryRunResult("/images/generations", payload);
        const data = await apiCall("/images/generations", { json: payload });
        const fmt = params.output_format || "png";
        const { files, ext } = await saveResults(data, {
          format: fmt,
          outputDir: a.output_dir,
          prefix: a.filename_prefix,
        });
        return buildResult(files, data, { returnImage: a.return_image !== false, ext, model, requested: params });
      } catch (e) {
        return errResult(e);
      }
    }
  );

  server.registerTool(
    "edit_image",
    {
      title: "画像編集 / 参照画像からの生成 (i2i)",
      description:
        "gpt-image-2.6 系(flare / sunburst)で既存画像を編集、または複数の参照画像から新しい画像を生成する(image-to-image)。" +
        "mask でインペイント、markup で注釈レイヤーによる編集指示が可能。出力は png/jpeg/webp(gif/svg は非対応)。" +
        "プロンプトには『変えるところ』と『維持するところ』を分けて書く。局所編集は complexity=low から試す。" +
        "ピクセル単位の同一性が必要な部分は、編集後に元画像へ合成すること(マスク外も厳密には不変と限らない)。" +
        MODEL_GUIDE,
      inputSchema: {
        ...commonShape,
        images: z
          .array(z.string())
          .min(1)
          .max(16)
          .describe("入力画像のファイルパス(1〜16枚)。複数枚なら先頭が編集対象、残りは参照画像。各画像の役割(キャラ/衣装/背景/画風など)はプロンプトで明示する"),
        mask: z.string().optional().describe("マスク画像のパス(透明部分が編集対象のインペイント用 PNG)"),
        markup: z
          .string()
          .optional()
          .describe("注釈レイヤー(透過 PNG)のパス。先頭画像に適用される。mask とは併用不可"),
        input_fidelity: z
          .enum(["low", "high"])
          .optional()
          .describe("入力画像の保持度。gpt-image-2.6 系では指定しないのが公式推奨のため、2.6 系モデルでは無視される(旧モデル用)"),
      },
    },
    async (a) => {
      try {
        if (a.mask && a.markup) throw new Error("mask と markup は併用できません。");
        const model = a.model ? resolveModel(a.model) : getSettings().model;
        const params = collectParams(a);
        validateParams(params, { edit: true });
        const notes = [];
        if (a.input_fidelity) {
          if (isGen26(model)) notes.push(`input_fidelity は ${model} では指定しない仕様のため無視しました。`);
          else params.input_fidelity = a.input_fidelity;
        }

        // Always send the model explicitly: the edits endpoint otherwise falls back to a different default model.
        const form = new FormData();
        const attached = [];
        form.append("model", model);
        form.append("prompt", a.prompt);
        for (const [k, v] of Object.entries(params)) {
          form.append(k, typeof v === "object" ? JSON.stringify(v) : String(v));
        }
        for (const p of a.images) {
          const { blob, name } = fileToBlob(p);
          form.append("image[]", blob, name);
          attached.push(`image[]: ${p}`);
        }
        if (a.mask) {
          const { blob, name } = fileToBlob(a.mask);
          form.append("mask", blob, name);
          attached.push(`mask: ${a.mask}`);
        }
        if (a.markup) {
          const { blob, name } = fileToBlob(a.markup);
          form.append("markup", blob, name);
          attached.push(`markup: ${a.markup}`);
        }
        if (a.dry_run) return dryRunResult("/images/edits", { model, prompt: a.prompt, ...params }, attached, notes);

        const data = await apiCall("/images/edits", { form });
        const fmt = params.output_format || "png";
        const { files, ext } = await saveResults(data, {
          format: fmt,
          outputDir: a.output_dir,
          prefix: a.filename_prefix || "edit",
        });
        return buildResult(files, data, {
          returnImage: a.return_image !== false,
          ext,
          model,
          requested: params,
          notes,
        });
      } catch (e) {
        return errResult(e);
      }
    }
  );

  await server.connect(new StdioServerTransport());
}

// Start the MCP server unless a CLI flag was handled above (must stay at the end of the file).
if (!process.argv.includes("--set-key") && !process.argv.includes("--status")) {
  main();
}

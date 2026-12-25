/**
 * A PRÉVIA DE UM CÔMODO (28/11/2026): a pintura cobrindo uma tela de 402 × 874,
 * os itens nos lugares do catálogo (`quarto.ts`), na ordem de desenho, e a
 * bandeja e a linha de botões por cima (`bandeja`). É onde os lugares se
 * compõem antes do simulador.
 *
 * Uso, de dentro de mobile/:
 *   node scripts/compor-comodo.mjs quarto berco,comoda,tapete /tmp/q.png bandeja
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
const [comodo, ids, saida, opcoes = ""] = process.argv.slice(2);
const itens = JSON.parse(execFileSync("bun", ["scripts/dados-do-comodo.ts", comodo, ids], { encoding: "utf8" }));
const u = (f) => "data:image/webp;base64," + readFileSync(f).toString("base64");
const W0 = 402, H = 874, P = 2752 / 1536;
const Wp = Math.max(W0, H / P), left = (W0 - Wp) / 2;
const arte = { quarto: "quarto-dia", banho: "banho-a-a-dia", cozinha: "cozinha-dia" }[comodo];
const comBandeja = opcoes.includes("bandeja");
const html = `<body style="margin:0;background:#000"><div style="position:relative;width:${W0}px;height:${H}px;overflow:hidden">
<img src="${u("assets/quartinho/" + arte + ".webp")}" style="position:absolute;left:${left}px;top:0;width:${Wp}px;height:${H}px">
${itens.map((i) => { const w = i.lugar.largura * Wp, h = w * i.proporcao * (i.lugar.achatar ?? 1); const x = left + i.lugar.x * Wp - w / 2, y = i.lugar.base * H - h;
  const sombra = i.apoio === "chao" ? `<div style="position:absolute;left:${x + w*0.08}px;top:${i.lugar.base*H - h*0.06}px;width:${w*0.84}px;height:${h*0.12}px;border-radius:50%;background:radial-gradient(rgba(60,30,15,.28),rgba(60,30,15,0) 70%)"></div>` : "";
  return sombra + `<img src="${u("assets/quartinho/" + i.id + ".webp")}" title="${i.id}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px">`; }).join("")}
${comBandeja ? `<div style="position:absolute;left:12px;right:12px;top:${0.665*H}px;height:48px;display:flex;gap:8px"><div style="width:48px;height:48px;border-radius:24px;background:rgba(220,205,255,.85)"></div><div style="flex:1;border-radius:24px;background:rgba(220,205,255,.85)"></div><div style="width:48px;height:48px;border-radius:24px;background:rgba(220,205,255,.85)"></div><div style="width:48px;height:48px;border-radius:24px;background:rgba(220,205,255,.85)"></div></div><div style="position:absolute;left:8px;right:8px;top:${0.735*H}px;bottom:14px;border-radius:28px;background:rgba(225,212,255,.92)"></div>` : ""}
<div style="position:absolute;left:12px;right:12px;top:66px;height:50px;border-radius:25px;background:rgba(220,205,255,.7)"></div>
</div></body>`;
const nav = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
const p = await nav.newPage({ viewport: { width: W0, height: H }, deviceScaleFactor: 2 });
await p.setContent(html); await p.waitForTimeout(500); await p.screenshot({ path: saida }); await nav.close();

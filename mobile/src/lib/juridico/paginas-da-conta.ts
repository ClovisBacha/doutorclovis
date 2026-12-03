/**
 * AS PÁGINAS DOS LINKS DO E-MAIL (02/12/2026). O e-mail de confirmar a conta e
 * o de trocar a senha levavam ao site antigo (`obstetrica.com.br/minha-conta`
 * e `/auth`): outra marca, com loja. Agora levam a duas páginas do app Mãe
 * Esperta, no mesmo GitHub Pages dos Termos, que funcionam em qualquer
 * aparelho (ela pode abrir o e-mail no computador):
 *
 * - `confirmado.html`: o Supabase já confirmou o e-mail ANTES de mandar para
 *   cá; a página só diz isso (ou que o link venceu) e leva de volta ao app.
 * - `nova-senha.html`: o link de recuperar traz a sessão no fragmento da URL
 *   (`#access_token=…&type=recovery`, o fluxo implícito do supabase-js, o do
 *   app); a página pede a senha nova e a grava pela API de autenticação
 *   (`PUT /auth/v1/user`), sem biblioteca nenhuma de fora, e encerra a sessão.
 *   O fragmento nunca vai ao servidor do GitHub, e a página o apaga da barra.
 *
 * ⚠️ O Supabase só manda para estes endereços se eles estiverem na lista de
 * "Redirect URLs" (Authentication → URL Configuration), coisa do dono. Fora
 * da lista, ele manda para o "Site URL", que é o site: o mesmo de antes.
 *
 * Sem react-native: é testado pelo bun e gerado por `scripts/gerar-juridico.ts`.
 */
import { escapar, pagina } from "./documento";

export const PAGINAS_DO_APP = "https://clovisbacha.github.io/doutorclovis";
export const ENDERECO_DO_EMAIL_CONFIRMADO = `${PAGINAS_DO_APP}/confirmado.html`;
export const ENDERECO_DA_NOVA_SENHA = `${PAGINAS_DO_APP}/nova-senha.html`;

/** A mesma regra do cadastro do app. */
export const SENHA_MINIMA = 8;

/** O app abre por aqui no iPhone (o `scheme` do app.json). */
const ABRIR_O_APP = "obstetrica://";

const ESTILO_DO_FORMULARIO = `<style>
label{display:block;font-weight:600;margin:1rem 0 .35rem}
input{width:100%;box-sizing:border-box;font:inherit;padding:.75rem;border:1px solid var(--linha);border-radius:12px;background:transparent;color:inherit}
button,.botao{display:inline-block;margin-top:1.25rem;padding:.8rem 1.4rem;border:0;border-radius:999px;background:var(--marca);color:#fff;font:inherit;font-weight:600;text-decoration:none}
.erro{color:var(--marca);font-weight:600}
[hidden]{display:none}
.pe{margin-top:2.5rem}
</style>`;

/** "Pronto, confirmado" (ou "o link venceu"), e o caminho de volta ao app. */
export function paraConfirmado(contato: string): string {
  return pagina(
    "E-mail confirmado — Mãe Esperta",
    `${ESTILO_DO_FORMULARIO}
<h1>Mãe Esperta</h1>
<div id="ok">
<p class="resumo">Pronto, o seu e-mail está confirmado.</p>
<p>Volte ao app Mãe Esperta e entre com o seu e-mail e a sua senha.</p>
<a class="botao" href="${ABRIR_O_APP}">Abrir o app</a>
</div>
<div id="venceu" hidden>
<p class="resumo">Este link não vale mais.</p>
<p>Ele já foi usado ou passou do prazo. No app, na tela de confirmar o e-mail, toque em “Reenviar o e-mail”, ou simplesmente entre: se a conta já estiver confirmada, entra.</p>
</div>
<p class="data pe">Dúvidas: <a href="mailto:${escapar(contato)}">${escapar(contato)}</a></p>
<script>
(function(){
  var q=new URLSearchParams(location.hash.slice(1)+"&"+location.search.slice(1));
  if(q.get("error")||q.get("error_code")){document.getElementById("ok").hidden=true;document.getElementById("venceu").hidden=false;}
  if(location.hash)history.replaceState(null,"",location.pathname);
})();
</script>`,
  );
}

/** A senha nova, gravada pela API de autenticação com a sessão do link. */
export function paraNovaSenha(contato: string, supabaseUrl: string, chave: string): string {
  return pagina(
    "Nova senha — Mãe Esperta",
    `${ESTILO_DO_FORMULARIO}
<h1>Mãe Esperta</h1>
<form id="form" hidden>
<p class="resumo">Escolha a sua senha nova.</p>
<label for="senha">Senha nova (${SENHA_MINIMA} caracteres ou mais)</label>
<input id="senha" type="password" autocomplete="new-password" minlength="${SENHA_MINIMA}" required>
<label for="de-novo">A mesma senha, de novo</label>
<input id="de-novo" type="password" autocomplete="new-password" minlength="${SENHA_MINIMA}" required>
<p id="erro" class="erro" role="alert"></p>
<button type="submit">Guardar a senha nova</button>
</form>
<div id="pronto" hidden>
<p class="resumo">Senha trocada.</p>
<p>Volte ao app Mãe Esperta e entre com o seu e-mail e a senha nova.</p>
<a class="botao" href="${ABRIR_O_APP}">Abrir o app</a>
</div>
<div id="venceu" hidden>
<p class="resumo">Este link não vale mais.</p>
<p>Ele já foi usado ou passou do prazo. No app, em “Esqueci a senha”, peça um link novo.</p>
</div>
<p class="data pe">Dúvidas: <a href="mailto:${escapar(contato)}">${escapar(contato)}</a></p>
<script>
(function(){
  var URL_=${JSON.stringify(supabaseUrl)},CHAVE=${JSON.stringify(chave)},MIN=${SENHA_MINIMA};
  var q=new URLSearchParams(location.hash.slice(1)+"&"+location.search.slice(1));
  var token=q.get("access_token");
  if(location.hash)history.replaceState(null,"",location.pathname);
  var $=function(id){return document.getElementById(id);};
  if(!token||q.get("type")!=="recovery"||q.get("error")){$("venceu").hidden=false;return;}
  $("form").hidden=false;
  $("form").addEventListener("submit",function(e){
    e.preventDefault();
    var a=$("senha").value,b=$("de-novo").value;
    if(a.length<MIN){$("erro").textContent="A senha precisa de "+MIN+" caracteres ou mais.";return;}
    if(a!==b){$("erro").textContent="As duas senhas não são iguais.";return;}
    $("erro").textContent="";
    var h={"apikey":CHAVE,"Authorization":"Bearer "+token,"Content-Type":"application/json"};
    fetch(URL_+"/auth/v1/user",{method:"PUT",headers:h,body:JSON.stringify({password:a})})
      .then(function(r){
        if(r.ok){$("form").hidden=true;$("pronto").hidden=false;
          fetch(URL_+"/auth/v1/logout?scope=local",{method:"POST",headers:h}).catch(function(){});return;}
        if(r.status===401||r.status===403){$("form").hidden=true;$("venceu").hidden=false;return;}
        return r.json().then(function(j){
          $("erro").textContent=j&&(j.error_code==="same_password"||/same/i.test(j.msg||""))
            ?"A senha nova precisa ser diferente da antiga."
            :"Não deu para guardar agora. Tente de novo.";
        });
      })
      .catch(function(){$("erro").textContent="Sem conexão. Tente de novo.";});
  });
})();
</script>`,
  );
}

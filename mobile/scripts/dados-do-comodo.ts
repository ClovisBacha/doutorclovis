/* Os itens de um cômodo, já na ordem de desenho, para `compor-comodo.mjs`. */
import { APOIO, emOrdemDeDesenho, ITENS } from "~/lib/quartinho/quarto";
const comodo = process.argv[2] ?? "quarto";
const ids = (process.argv[3] ?? "").split(",").filter(Boolean);
const postos = ids.length
  ? ids
  : ITENS.filter((i) => i.comodo === comodo && !i.desenhado).map((i) => i.id);
const itens = emOrdemDeDesenho(postos as never).map((i) => ({
  id: i.id,
  lugar: i.lugar,
  proporcao: i.proporcao,
  apoio: APOIO[i.id],
  nome: i.nome,
}));
console.log(JSON.stringify(itens));

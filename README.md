# Finanças 50-30-20

Painel simples para organizar os gastos do mês pelo modelo **50/30/20**,
publicado com GitHub Pages. É um site estático (HTML, CSS e JavaScript):
não tem servidor nem banco de dados, e **os dados ficam só no seu
navegador** (localStorage). Nada é enviado para lugar nenhum.

## O modelo 50/30/20

A renda líquida do mês é dividida em três partes:

- **50% — Necessidades:** moradia, mercado, contas, transporte.
- **30% — Desejos:** lazer, delivery, assinaturas, compras por gosto.
- **20% — Poupança:** o que você guarda/investe. Essa categoria não tem
  teto diário; ela mostra a meta do mês, quanto já foi guardado e
  quanto falta.

## A regra do teto diário

Nas categorias de 50% e 30%, o que importa é o **teto diário**:

```
teto diário = orçamento mensal da categoria ÷ dias do mês
```

O valor **"ainda pode gastar hoje"** nasce desse teto e **acumula sobra
e dívida dia a dia**, contando a partir do primeiro lançamento do mês:

- Teto de R$ 50 e você gastou só R$ 25 hoje → amanhã pode gastar
  **R$ 75** (os R$ 25 que sobraram somam ao teto de amanhã).
- Teto de R$ 50 e você gastou R$ 100 hoje → hoje o saldo fica
  **−R$ 50**; amanhã pode gastar **R$ 0**, porque o teto de amanhã paga
  a dívida; só no outro dia voltam os R$ 50.

Ou seja: o que passa vira dívida e os dias seguintes pagam antes de
liberar gasto novo; o que sobra vira fôlego para os próximos dias.
Quando o saldo está negativo, a tela mostra quanto você está devendo
para o teto e em quantos dias ele libera de novo.

## Como usar

1. Abra a página e informe sua **renda líquida do mês**.
2. Registre cada gasto com **valor, descrição, categoria e data**.
3. Antes de gastar, olhe o **"ainda pode gastar hoje"** da categoria.
4. No histórico do mês dá para excluir um lançamento errado.
5. Use as setas no topo para ver outros meses. A renda de um mês novo
   começa herdando a do mês anterior, até você ajustar.

## Privacidade

- Começa vazio: nenhum dado vem embutido no código.
- Renda e lançamentos ficam no `localStorage` do navegador onde você
  abriu a página. Limpar os dados do navegador apaga os registros.
- Como cada navegador tem os próprios dados, o celular e o computador
  não compartilham os lançamentos entre si.

## Estrutura

- `index.html` — a página.
- `style.css` — visual limpo, cores neutras, feito para celular.
- `logic.js` — a regra do teto diário (sobra/dívida acumulando).
- `app.js` — interface, validação em português e localStorage.

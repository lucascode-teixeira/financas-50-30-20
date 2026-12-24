# Relatório de análise — Finanças 50-30-20

## Resumo

O projeto é um painel financeiro pessoal estático, feito com HTML, CSS e JavaScript puro. Ele aplica a divisão 50/30/20, registra renda e lançamentos e mantém os dados no `localStorage` do navegador. A organização é pequena e fácil de entender; não há dependências, servidor ou processo de build.

**Avaliação geral:** boa base para uso individual e local. Os principais pontos de atenção são a validação dos dados persistidos, o tratamento de falhas ao salvar a renda e a experiência de registrar lançamentos quando se está consultando outro mês.

## Estrutura e funcionamento

- `index.html`: estrutura da página, navegação mensal, formulário e histórico.
- `style.css`: layout responsivo simples, com foco em telas estreitas.
- `logic.js`: cálculo do teto diário, saldo disponível e dias para quitar saldo negativo.
- `app.js`: estado da aplicação, validação, renderização e persistência local.
- `README.md`: explica o modelo, o uso e a privacidade declarada.

A renda é dividida em 50% para necessidades, 30% para desejos e 20% para poupança. Nas duas primeiras categorias, o saldo diário acumula teto não usado e déficit desde o primeiro lançamento daquele mês. A renda de um mês sem valor próprio herda o registro anterior mais recente.

## Pontos positivos

- Código pequeno e sem dependências externas, adequado para publicação em GitHub Pages.
- Separação razoável entre cálculo (`logic.js`) e interface/armazenamento (`app.js`).
- Valores e datas são validados antes de criar lançamentos; descrições são escapadas antes de entrar no HTML.
- Falhas de gravação dos lançamentos e da exclusão exibem mensagens ao usuário.
- O README documenta a regra de cálculo e as limitações do armazenamento local.

## Achados e prioridades

### 1. Falha ao salvar renda deixa o estado em memória alterado — média

Em `app.js`, a renda é alterada no objeto `state` antes de `save()`. Se o `localStorage` falhar, a interface informa que não salvou, mas a nova renda continua em memória e pode aparecer em renderizações seguintes até a página ser recarregada. Isso deixa a mensagem e o estado visível inconsistentes.

**Recomendação:** gravar uma cópia do estado e só confirmar a alteração em memória depois de persistir com sucesso, ou restaurar o valor anterior no `catch`.

### 2. O formulário não acompanha o mês em consulta — média

Ao navegar para um mês anterior ou futuro, o campo de data continua preenchido com a data de hoje. Um lançamento feito nessa tela pode ser salvo em outro mês e não aparecer no histórico exibido após o registro.

**Recomendação:** ao mudar o mês, ajustar a data para esse mês (preservando o dia quando possível) ou avisar claramente que o lançamento será gravado na data escolhida.

### 3. Leitura do `localStorage` valida pouco o formato — média

`load()` verifica apenas a existência de `incomes` e se `entries` é uma lista. Valores malformados ou alterados manualmente podem causar erros durante renderização ou cálculos. Não há migração nem recuperação por registro.

**Recomendação:** validar tipos e campos de cada renda e lançamento ao carregar; ignorar itens inválidos e oferecer uma mensagem de recuperação quando necessário.

### 4. Cálculos monetários usam ponto flutuante — baixa

Os valores são representados como números decimais de JavaScript. O arredondamento do valor inserido ajuda, mas somas e divisões repetidas ainda podem produzir pequenas diferenças de precisão.

**Recomendação:** armazenar valores em centavos inteiros e converter para reais apenas na apresentação, especialmente se o projeto ganhar mais operações financeiras.

### 5. Não há suíte de testes ou automação de qualidade — baixa

O README não descreve testes, e o repositório contém apenas os cinco arquivos da aplicação. Regras como fevereiro em ano bissexto, gasto acima do teto, ausência de lançamentos e renda herdada merecem casos automatizados.

**Recomendação:** adicionar testes unitários para `logic.js` e testes de interface para gravação, navegação e exclusão.

## Privacidade e segurança

O aplicativo não contém integração de rede e grava os dados em `localStorage`, conforme o README. Isso mantém os dados isolados por navegador e dispositivo, mas qualquer pessoa com acesso ao perfil do navegador pode acessar ou apagar esses registros. Não há criptografia, sincronização ou backup.

As descrições são escapadas antes da renderização. Um dado de categoria inválido vindo de um `localStorage` adulterado, porém, é inserido como texto HTML no histórico; a validação dos dados na carga também deve tratar esse campo como não confiável.

## Limitações funcionais observadas

- Não há edição de lançamento nem exportação/importação de backup.
- É possível escolher datas futuras e lançar em mês diferente do que está aberto.
- A renda herdada é baseada no registro anterior mais recente, comportamento que está documentado no README.
- A disponibilidade diária é contabilizada a partir do primeiro lançamento da categoria no mês, como descrito no README; essa regra deve ser mantida em mente ao interpretar o saldo antes do primeiro gasto.

## Próximos passos sugeridos

1. Corrigir a consistência do estado quando salvar renda falhar.
2. Alinhar o campo de data ao mês que está aberto e esclarecer o mês de destino do lançamento.
3. Validar e normalizar dados carregados do `localStorage`.
4. Cobrir os cálculos de `logic.js` com testes automatizados.
5. Considerar backup/exportação e edição de lançamentos para reduzir risco de perda de dados.

## Escopo desta análise

Análise estática dos arquivos presentes no repositório. Não foram executados testes nem validações em navegador.

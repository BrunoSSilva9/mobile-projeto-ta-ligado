# Plano – Painel no design system v2, com a marca da operadora em ambiente simulado

> **Implementado por inteiro em 2026-12-05** (PW-0 a PW-5, a pedido do usuário, numa só entrega). Amplia o item Could **B-045** do backlog. O que mudou em relação ao plano: o aviso de simulação é uma faixa no topo, **na ordem normal da página** (não fica colada ao rolar), para não cobrir os alertas em tempo real; a logo usada é a "Equatorial Energia" das distribuidoras, extraída do guia (página 18). As decisões propostas são **S-63** e **S-64** (seção 2); as dúvidas que dependem do usuário estão na seção 9.

## 1. Objetivo

1. Deixar o **Painel da Operadora** com a mesma linguagem visual do app do cidadão (design system v2, [06](06-design-system.md), [ADR-0006](adr/0006-redesign-design-system-v2.md)): azul para ações, vermelho, laranja e verde só para a situação da energia (sempre com ícone e texto), fonte Atkinson Hyperlegible, cartões brancos sobre fundo cinza-claro.
2. Mostrar o painel como uma **integração do Tá Ligado? com a Equatorial Pará**, com a logo da empresa ao lado da logo do Tá Ligado?.
3. Deixar claro, **uma única vez, visível no topo de todas as telas**, que é um **ambiente simulado** para fins acadêmicos: a integração real é trabalho futuro ([ADR-0001](adr/0001-integracao-simulada-com-operadora.md)).

**Fora do escopo:** mudar funcionalidades, endpoints ou eventos; mudar o app do cidadão; hospedar o painel na internet.

## 2. Decisões propostas

| ID | Decisão |
|---|---|
| S-63 | O painel **adota o design system v2** do app (cores, fonte, cantos, ícones com texto), substituindo o tema verde próprio. Revoga a parte de S-53 que manteve o tema atual e o aviso do [06](06-design-system.md) de que o painel ficava fora do redesign. Diferenças intencionais em relação ao app, por ser uma tela de computador usada com mouse: texto base de **16 px** (o app usa 18), botões e campos de **48 px** de altura (o app usa 56) e tabela mais densa. O mínimo de 14 px e o alvo de 48 px continuam valendo. |
| S-64 | **Marca da operadora em ambiente simulado.** A logo da Equatorial Pará aparece no cabeçalho e no login, sempre ao lado da logo do Tá Ligado? e **nunca sozinha**. Uma **faixa** no topo de todas as telas (na ordem normal da página), que não pode ser fechada, avisa que é uma simulação, e **é o único lugar** com esse aviso (sem repetir no login, no rodapé nem em outro texto). Não se copia o site, as cores nem o layout da Equatorial: só a logo, como "empresa parceira simulada". O painel continua rodando só no notebook, sem endereço público. |

## 3. O que muda: de → para (tokens)

Todos os valores vêm de `apps/mobile/src/theme/colors.ts`. Ficam num `tokens.css` novo; nenhum outro arquivo do painel tem cor solta.

| Hoje (`tokens.css`, tema verde) | Passa a ser (v2) | Uso |
|---|---|---|
| `--color-action` `#006e2c` | `--color-action` `#1D4ED8`, `--color-action-pressed` `#1E3A8A`, `--color-action-soft` `#EFF4FF` | botões, links, aba ativa, foco |
| `--color-primary`, `--color-lime`, `--color-mint` | removidos (`--color-lime` `#A3E635` fica **só** na logo) | — |
| `--color-brand-900` `#16382b` (barra escura) | `--color-brand-navy` `#0B1F3A` **só na logo**; barra superior branca | cabeçalho |
| `--color-bg-page` `#f1fcf3` | `--color-bg-page` `#F6F7F9` | fundo das páginas |
| `--color-bg-card` `#ebf7ed`, `--color-bg-soft`, `--color-surface-tint` | `--color-surface` `#FFFFFF` + borda `--color-border-divider` `#E2E8F0`, sem sombra | cartões, tabela, diálogos |
| `--color-text-primary` `#141e18` | `#0F172A` | texto |
| `--color-text-secondary` `#3e4a3e`, `--color-text-muted` `#6e7a6d` | `--color-text-secondary` `#475569` (um só tom secundário) | textos de apoio |
| (sem token) | `--color-border-field` `#64748B`, `--color-border-subtle` `#CBD5E1`, `--color-danger` `#B42318`, `--color-disabled-bg` `#E2E8F0`, `--color-disabled-text` `#475569` | campos, erros, desativado |
| `--color-no-power*` (`#ba1a1a`…) | `--situacao-sem-energia-texto` `#B42318`, `-fundo` `#FEE4E2`, `-marcador` `#D92D20` | sem energia |
| `--color-flicker*` (`#ce8300`…) | `--situacao-oscilando-texto` `#93370D`, `-fundo` `#FEF0C7`, `-marcador` `#F79009` | oscilando |
| `--color-restored` `#34a853` | `--situacao-normal-texto` `#067647`, `-fundo` `#DCFAE6`, `-marcador` `#067647` | normal / resolvida |
| selos de status em `global.css` | `--andamento-{recebida,em-atendimento,resolvida,improcedente,cancelada}-{texto,fundo}` | selos da tabela e do detalhe |
| `Plus Jakarta Sans` (400–800) | `Atkinson Hyperlegible` 400 e 700 (Google Fonts) | todo o texto |
| raios 8/12/16 | campo 8, botão 12, cartão 16, pílula 9999 | — |
| `--shadow-sm`, `--shadow-md` | sem sombra nos cartões; sombra só no diálogo e nos alertas que flutuam | — |

Tipografia do painel (S-63): título da página 28/34, título de cartão 22/28, subtítulo 20/26, texto 16/24, rótulo 16/22 em negrito, legenda 14/20. Sem texto todo em maiúsculas e sem `letter-spacing` negativo.

## 4. Mapeamento por tela e componente

| Onde | Hoje | Mudança |
|---|---|---|
| `index.html` | título "Tá Ligado? \| Painel da Operadora", `theme-color` verde, Plus Jakarta | título "Tá Ligado? × Equatorial Pará | Central de operações", `theme-color` `#0B1F3A`, fonte Atkinson Hyperlegible, favicon do raio (o mesmo do app) |
| **Novo** `AvisoDeSimulacao` | — | faixa no topo de todas as telas (login inclusive), **na ordem normal da página** (não cola ao rolar, para não cobrir os alertas em tempo real), com ícone e texto: "**Ambiente simulado** para o trabalho acadêmico do Tá Ligado? (UNIFESSPA). Não é um sistema da Equatorial Pará e os dados são fictícios." `role="note"`, contraste AA, não pode ser fechada |
| **Novo** `MarcaConjunta` | logo só em texto, repetida no login e na barra | logo do Tá Ligado? (quadrado azul-noite com o raio lima, como em `apps/mobile/src/components/Logo.tsx`), "×" e a logo da Equatorial com `alt="Equatorial Pará (parceira simulada)"`. Sem o arquivo da logo, aparece o nome "Equatorial Pará" em texto |
| `BarraSuperior` | fundo verde-escuro, pílula de conexão com ponto colorido | fundo branco com borda inferior; `MarcaConjunta`, subtítulo "Central de operações"; pílula de conexão com **ícone e texto** (conectado / reconectando); "Ativar som" e "Sair" como botões secundários azuis |
| `LoginPage` (P-01) | cartão verde-claro | cartão branco; `MarcaConjunta` em cima; título "Entre no painel"; sem aviso próprio (a faixa do topo já cobre) |
| `PainelPage` (P-02): abas | aba ativa verde | aba ativa com sublinhado e texto azuis; o comportamento de teclado (F2-8) não muda |
| `Filtros` | campos e checkboxes do tema verde | campos de 48 px, borda `--color-border-field`, foco azul de 3 px |
| `Indicadores` | cartões verdes | quatro cartões brancos, número em 28 px e rótulo em 14 px |
| `TabelaDenuncias` | selos coloridos só com texto | selos de **tipo** com ícone (sem energia: raio cortado; oscilando: pulso) e de **andamento** com ícone e cor do token; "Prioritária" e "Nova" com ícone; linha prioritária com faixa lateral azul-noite em vez de fundo |
| `MapaDenuncias` | `CircleMarker` com cor fixa no código (`#ba1a1a`, `#ce8300`, `#6e7a6d`); a legenda só diferencia por cor | marcador `divIcon` com ícone dentro: **círculo** vermelho com raio cortado (sem energia), **círculo** laranja com pulso (oscilando), **quadrado** cinza com visto (encerrada); prioritária com anel mais grosso. A legenda mostra os mesmos ícones. As cores saem do código e passam a vir de classes CSS |
| `features/denuncias/mapa.ts` | `corDoPino` devolve hexadecimal | vira `classeDoPino` (`pino--sem-energia`, `pino--oscilando`, `pino--encerrada`) |
| `PorBairro` e `DialogoConfirmacao` | cartões verdes, botão de perigo vermelho | cartões brancos com selo da situação do bairro (ícone e texto); o botão de confirmar continua com a cor de perigo, porque é ação destrutiva, com ícone e texto |
| `DetalhePage` (P-03), `EditorDePrevisao`, `GaleriaDeFotos` | blocos verdes | cartões brancos; status atual com selo de andamento; histórico com linha do tempo simples; botões de ação azuis e "Improcedente" como secundário |
| `AlertaNovaDenuncia` | alerta verde | alerta branco com borda azul e ícone, sombra flutuante; `aria-live` não muda |

**Ícones:** o painel não tem biblioteca de ícones. Para não mudar a stack, um componente `Icone.tsx` traz, como SVG embutido, só os ícones usados no app (raio cortado, pulso, visto, relógio, ferramenta, x, proibido, alerta, sinal de conexão). Os desenhos vêm dos Ionicons (licença MIT, citada no arquivo). Todo ícone tem texto visível ao lado, ou `aria-hidden` quando o texto já diz o mesmo.

## 5. Arquivos da marca

- A logo vai em `apps/painel/public/marca/` (SVG de preferência), com a do Tá Ligado? exportada do app.
- O caminho e o texto alternativo ficam num só lugar (`src/marca.ts`), para trocar ou remover com facilidade.
- A logo é usada **sem alterações** (sem trocar cores nem cortar), em tamanho pequeno (até 32 px de altura) e sempre junto da faixa de simulação.

## 6. Etapas (uma de cada vez, com testes, verificação e commit próprios)

| Etapa | Conteúdo | Testes |
|---|---|---|
| **PW-0** Decisões e documentação | S-63 e S-64 em [01](01-visao-e-escopo.md); seção do painel em [06](06-design-system.md); B-045 ampliado e B-047 (marca simulada) em [14](14-roadmap-e-backlog.md); nota no ADR-0001; este plano aprovado | — |
| **PW-1** Tokens e fonte | `tokens.css` v2, Atkinson Hyperlegible, `global.css` reescrito sobre os tokens novos, sem mudar o HTML | **novo** `tests/regras-do-tema.test.ts`: falha se achar hexadecimal, `rgba(` ou nome de fonte fora de `src/styles/tokens.css`; **novo** teste de contraste dos pares texto/fundo do `tokens.css` (4,5:1 para texto e 3:1 para ícone e borda) |
| **PW-2** Ícones, selos e mapa | `Icone.tsx`; selos de tipo, andamento, prioridade e "Nova" com ícone; marcadores `divIcon` com formato diferente por situação; legenda com ícones; `corDoPino` → `classeDoPino` | selos com ícone e texto; marcador de encerrada é quadrado; legenda; `unidades.test.ts` ajustado para `classeDoPino` |
| **PW-3** Marca conjunta e aviso de simulação | `AvisoDeSimulacao`, `MarcaConjunta`, `src/marca.ts`, título e favicon | o aviso aparece no login, no painel e no detalhe, e não tem botão de fechar; a logo tem `alt`; sem o arquivo, aparece o nome em texto |
| **PW-4** Telas | login, barra superior, abas, filtros, indicadores, por bairro, detalhe e alertas no visual novo | os testes de comportamento continuam passando; ajustes só onde o texto ou o rótulo acessível mudar |
| **PW-5** Acessibilidade e fechamento | foco visível em tudo, navegação só por teclado, zoom de 200% sem rolagem lateral, leitor de tela no aviso e nos selos; README (como trocar a logo), CHANGELOG, CLAUDE.md (a regra "o painel mantém o tema verde próprio" sai) | lint, typecheck e todos os testes do painel |

Estimativa: de 8 a 12 horas no total (o B-045 original previa 3 horas só para as cores de situação).

## 7. Testes existentes que vão mudar

- `login.test.tsx` procura o rótulo "Tá Ligado? Painel da Operadora", que passa a ser o da marca conjunta.
- `painel.test.tsx` ("a legenda explica as cores"): os textos da legenda continuam, mas cada item passa a ter ícone.
- `unidades.test.ts`: `corDoPino` vira `classeDoPino`.
- Os demais testes de comportamento (tempo real, lote, indicadores, previsão, galeria) não deveriam mudar. Se mudarem, a mudança vai ser avisada na entrega da etapa.

## 8. Riscos

| Risco | Cuidado |
|---|---|
| Parecer um sistema oficial da Equatorial | faixa fixa sem botão de fechar, aviso único na faixa fixa do topo, nenhum endereço público, logo nunca sozinha |
| Uso de marca de terceiros num repositório | depende da visibilidade do repositório e de onde vem o arquivo (seção 9) |
| Troca de paleta deixar algum par sem contraste | teste de contraste no PW-1, como já existe no app |
| Marcadores do mapa ficarem pesados com muitas denúncias | `divIcon` só com SVG pequeno; os dados de demonstração têm poucas dezenas de pontos |
| Regressão nos testes do painel por classes CSS renomeadas | os testes procuram por papel e texto, não por classe; rodar a suíte inteira a cada etapa |

## 9. Respostas do usuário (2026-12-05)

1. **Arquivo da logo:** o usuário envia o guia de identidade visual da Equatorial, com as logos. A logo é usada sem alterações.
2. **Versionar a logo:** pode versionar. O usuário a tira do repositório e a põe no `.gitignore` depois.
3. **Aviso:** texto aprovado e aparece **uma única vez**, na faixa fixa do topo.
4. **Nome no cabeçalho:** "Central de operações".

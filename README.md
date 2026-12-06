# Tá Ligado?

Aplicativo mobile para **registrar denúncias de queda de energia elétrica** em Marabá-PA e acompanhar a situação em tempo real. O cidadão informa que está sem luz, a ocorrência é registrada (localização, horário e detalhes) e chega **em tempo real à operadora (Equatorial Pará)**, que atualiza o status e a previsão de reparo. A integração com a operadora é **simulada** por um Painel Web (ver [ADR-0001](docs/adr/0001-integracao-simulada-com-operadora.md)).

> Projeto final da disciplina de **Desenvolvimento Mobile (UNIFESSPA)**.
> **Status:** Fases 0 e 1 (MVP) e o redesign do app (design system v2) concluídos; **Fase 2 implementada na branch `feature/fase-2`** (cancelar, pessoas e necessidade especial, fotos, perfil e exclusão de conta, previsão editável, lote por bairro, indicadores, acessibilidade), com os 102 bairros de Marabá no seed e o **painel no design system v2 com a marca Tá Ligado? × Equatorial Pará**. Resta apenas o push (F2-9), condicional a *development build* e credenciais (PEN-04). Ver o `CHANGELOG.md`, o [plano da Fase 2](docs/18-plano-fase-2.md) e o roteiro abaixo.

- **Protótipo (Figma):** <https://www.figma.com/design/XiDKX3D8j02JggOwKPDdGp/Mobile---T%C3%A1-ligado-?node-id=0-1>

## Visão geral

| Aplicação | Pasta | Para quem | Tecnologias |
|---|---|---|---|
| App do cidadão | `apps/mobile` | Cidadão | React Native, Expo, TypeScript, Expo Router, React Native Maps, Expo Location, Image Picker, Notifications, socket.io-client |
| Painel da operadora | `apps/painel` | Operador (Equatorial, simulada) | React, Vite, TypeScript, Leaflet, socket.io-client |
| API | `apps/api` | Os dois clientes | Node.js, Express, Prisma, PostgreSQL, Socket.IO, JWT |

Fluxo resumido: **cidadão envia → API salva → painel recebe em tempo real → operador atualiza o status → app recebe (WebSocket e push)**. Diagrama em [docs/07-arquitetura.md](docs/07-arquitetura.md#2-fluxo-em-tempo-real).

## Como rodar o projeto

**Pré-requisitos:** Node.js 22 LTS ou superior (testado com 24), npm 10+, Docker com Compose 2.24 ou superior (PostgreSQL; a primeira subida precisa de internet para montar a imagem `preparar-banco`) e o app **Expo Go** no celular (Android ou iOS). Reserve **pelo menos 4 GB livres em disco** para `node_modules` e para a imagem do Docker.

```bash
# 1. Dependências (monorepo com npm workspaces)
npm install

# 2. Variáveis de ambiente (copie os exemplos; os .env não vão para o Git)
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/painel/.env.example apps/painel/.env
cp apps/mobile/.env.example apps/mobile/.env   # ajuste EXPO_PUBLIC_API_URL com o IP da sua máquina

# 3. Banco de dados (PostgreSQL 17) já pronto: sobe o container, aplica as migrations e roda os seeds
#    (102 bairros urbanos de Marabá, operador de teste e dados de demonstração). Na 1ª vez demora
#    alguns minutos, porque monta a imagem `preparar-banco`.
npm run db:up

# 4. (Opcional) Rodar as migrations e o seed à mão (o passo 3 já fez isso):
#    npm run db:migrate && npm run db:seed

# 5. Subir a API e o painel com um comando...
npm run dev          # API em http://localhost:3000 e painel em http://localhost:5173
#    ...e o app em OUTRO terminal (precisa de terminal interativo para mostrar o QR code):
npm run dev:mobile   # abre o Expo; escaneie o QR code com o Expo Go
#    ...ou cada app separado:
npm run dev:api      # http://localhost:3000  (GET /health)
npm run dev:painel   # http://localhost:5173
```

**Por que o app fica em outro terminal:** o Expo só desenha o QR code e aceita atalhos (`r`, `a`, `s`) em terminal interativo. Quando ele roda junto com os outros apps pelo `npm run dev` (a saída passa por um filtro), ele sobe o Metro mas mostra só "Waiting on http://localhost:8081", sem QR code. Por isso `npm run dev` sobe só a API e o painel, e o app sobe com `npm run dev:mobile` num segundo terminal. Sem QR code, também dá para abrir `exp://<IP da máquina>:8081` no Expo Go.

**Conta Expo (obrigatória):** o Expo Go exige que o Expo CLI do computador e o app Expo Go do celular estejam **logados na mesma conta Expo** (gratuita, em <https://expo.dev/signup>). No computador rode `npx expo login` (confira com `npx expo whoami`) e entre com a mesma conta no Expo Go. Sem isso, o celular mostra "You need to be signed in to Expo Go and Expo CLI". O celular e o computador também precisam estar na mesma rede; em redes que isolam aparelhos (como o Wi-Fi da universidade), use `npx expo start --tunnel` em `apps/mobile`.

**Operador de teste (somente desenvolvimento):** `operador@taligado.local` / `operador-dev-123` (valores de `SEED_OPERADOR_*` em `apps/api/.env`; é a senha padrão do `docker compose` quando o arquivo não existe).

**Verificações:** `npm run lint`, `npm run typecheck` e `npm test` na raiz rodam todos os apps. Para a cobertura da API: `npm run test:coverage -w apps/api`.

**Banco de teste:** os testes de integração da API usam o banco `taligado_test` (o mesmo servidor do Docker), **criado e migrado automaticamente** na primeira execução. Eles apagam as tabelas desse banco a cada teste, então **nunca** apontam para o banco de desenvolvimento: o `vitest.config.ts` troca o nome do banco para `*_test` e o `globalSetup` recusa qualquer banco cujo nome não termine em `_test`. Rode `npm run db:up` antes de `npm test`.

**Docker Compose (`docker-compose.yml`, na raiz):** `npm run db:up` sobe o PostgreSQL (`db`) e depois um container de uso único, `preparar-banco` (`docker/preparar-banco.Dockerfile`), que roda `prisma migrate deploy`, `prisma db seed` e, por padrão, o seed de demonstração, e termina. Repetir é seguro. Para **não** criar os dados de demonstração, rode `SEED_DEMO=false npm run db:up` (ou ponha `SEED_DEMO=false` no `.env` da raiz). O operador usa `SEED_OPERADOR_*` do `apps/api/.env` (sem ele, `operador-dev-123`). **Zerar tudo** (apaga o banco de desenvolvimento): `docker compose down -v` e depois `npm run db:up`.

**Banco que já existia (alternativa a `docker compose down -v`, mantendo o container):** o seed **não apaga** nada. Quem já tinha um banco de desenvolvimento com a lista antiga de bairros (17 itens) precisa zerá-lo para ficar só com os 102 bairros atuais. **Isso apaga todos os dados do banco de desenvolvimento** (nunca o de teste nem um de produção):

```bash
cd apps/api
npx prisma migrate reset --force   # apaga tudo, reaplica as migrations e já roda o db:seed
npm run db:seed:demo               # contas e denúncias de demonstração (o `db:up` faz isso sozinho)
```

O `db:seed` pode rodar várias vezes (atualiza os bairros e o operador sem duplicar). Um banco novo (`npm run db:up`) não precisa do reset.

**Dados de demonstração:** o `npm run db:up` já os cria (desligue com `SEED_DEMO=false`). Para recriá-los à mão, `npm run db:seed:demo -w apps/api` cria 3 contas de cidadão de exemplo (`demo1@taligado.local`, `demo2@taligado.local` e `demo3@taligado.local`, senha `demo-12345`) e 5 denúncias em estados variados (recebida, em atendimento, oscilação, resolvida e improcedente), para a Início, o Mapa e o painel não ficarem vazios. Pode rodar várias vezes (só recria as denúncias dessas contas) e **nunca roda em produção**.

## Checklist para a apresentação (tudo no notebook + um celular)

Cenário: o notebook roda API, banco e painel; o celular (Expo Go) aparece espelhado na TV. Nada fica público: **não há túnel nem hospedagem**.

**Antes (ensaie na rede do local):**
1. **Rede:** notebook e celular na **mesma rede**. Em Wi-Fi que isola aparelhos (como o da universidade), use o **hotspot do celular** e conecte o notebook nele.
2. **IP do notebook:** rode `ipconfig` e anote o IPv4 do adaptador Wi-Fi. **Ele muda a cada rede.** Em `apps/mobile/.env` ponha `EXPO_PUBLIC_API_URL=http://<IP>:3000`.
3. **Firewall:** se o app disser "Sem conexão", libere a porta 3000 no Firewall do Windows (numa rede **Pública** ele costuma bloquear). Teste `http://<IP>:3000/health` no navegador do celular: deve mostrar `"db":"up"`.
4. **Dados:** o `npm run db:up` já cria os dados de demonstração; para voltá-los ao estado inicial, `npm run db:seed:demo -w apps/api`.
5. **Conta Expo:** o Expo CLI do notebook e o Expo Go do celular precisam estar logados na **mesma conta** (veja "Conta Expo" acima).

**Na hora:**
1. Abra o **Docker Desktop** e espere ficar "running". Sem ele o banco cai e o login dá erro 500.
2. Na raiz: `npm run db:up` e `npm run dev` (API em `:3000` e painel em `:5173`).
3. Em **outro terminal**, em `apps/mobile`: `npx expo start -c` (o `-c` é necessário sempre que o `EXPO_PUBLIC_API_URL` mudar) e escaneie o QR code no Expo Go.
4. **Painel:** abra `http://localhost:5173` no notebook, entre como operador e clique em **Ativar som**.
5. Celular: ligue o **modo não perturbe** antes de espelhar na TV, e siga o [roteiro de demonstração](#roteiro-de-demonstração).

**Plano B:** se o celular não alcançar o notebook, confira nesta ordem: mesma rede (ou hotspot), IP atualizado no `.env` e Expo reiniciado com `-c`, firewall e Docker no ar.

## Painel: marca e aviso de simulação

O painel mostra o **Tá Ligado? × Equatorial Pará** e, no topo de todas as telas, **um único aviso** de ambiente simulado (decisão S-64). A logo da Equatorial segue o Guia Rápido de Aplicação de Marca do Grupo Equatorial (ago/2024): é o logotipo "Equatorial Energia" das distribuidoras, usado sem alterações. Para trocá-la ou retirá-la, mexa só em `apps/painel/src/marca.ts` e no arquivo `apps/painel/public/marca/equatorial-energia.png`; sem o arquivo, o painel mostra o nome "Equatorial Pará (EQTL – PA)" em texto. Se for tirar a logo do repositório, acrescente `apps/painel/public/marca/equatorial-energia.png` ao `.gitignore`.

## Roteiro de demonstração

Teste ponta a ponta, com os três lados ao mesmo tempo (API, painel no navegador e app no celular):

1. `npm run db:up` (já roda as migrations e os seeds) e `npm run dev` (API em `:3000` e painel em `:5173`). Em **outro terminal**, `npm run dev:mobile` (Expo e QR code).
2. **Painel:** entre como `operador@taligado.local` (senha em `apps/api/.env`). Abra a aba **Lista** e clique em **Ativar som**.
3. **Celular (Expo Go):** **cadastre** uma conta de cidadão e entre. Na Início, confira "Olá, {nome}", o cartão **"Energia no seu bairro agora"** (situação **Normal**) e os atalhos.
4. **Denunciar:** toque em **"Fazer denúncia"** e siga os 3 passos: escolha **"Estou sem energia"**, confira o endereço achado pelo GPS ("Sim, está certo") e toque em **"Enviar denúncia"**. Anote o número da denúncia (`TL-AAAA-NNNNNN`).
5. **Painel, sem recarregar:** em até 2 s a denúncia aparece na lista com o alerta "Nova denúncia" e o som.
6. **Painel:** filtre por status, veja a denúncia no **Mapa**, abra o detalhe e clique em **Iniciar atendimento** (com previsão de reparo).
7. **App:** o detalhe e "Minhas denúncias" mostram **Em atendimento** em até 2 s, com o histórico e a previsão. Na Início o cartão muda para **Sem energia**, e na aba **Mapa** o bairro ganha o marcador e uma linha de área na cor da situação.
8. **Painel:** marque como **Resolvida**. O app atualiza, o bairro volta a **Normal** e a ocorrência aparece no filtro **Normal** da aba Mapa.
9. **Limite:** com a denúncia em aberto, tente enviar uma segunda: o app avisa e leva à que está aberta (409). Depois de resolvida, é possível enviar outra.
10. **Improcedente:** no painel, o botão exige a justificativa (10 a 500 caracteres); ela aparece para o cidadão no detalhe.
11. **Offline:** desligue a internet do celular. As telas continuam com os dados salvos e o aviso "Sem conexão" com a data da última atualização; o formulário guarda o rascunho. Religue: tudo atualiza sozinho.
12. **Cancelar:** no app, com uma denúncia **Recebida**, abra o detalhe e toque em **"Cancelar denúncia"**; confirme no aviso. O painel mostra **Cancelada** sem recarregar. O botão não existe em "Em atendimento".
13. **Pessoas, necessidade especial e fotos:** no passo 3 de "Fazer denúncia", escolha a **faixa de pessoas**, responda **Sim/Não** à pergunta sobre necessidade especial (o "Sim" exige marcar o consentimento específico) e anexe até **3 fotos** (a foto é reduzida e perde os metadados antes de subir). No painel, a denúncia aparece **Prioritária** no topo e o detalhe mostra a faixa, a necessidade e a **galeria de fotos**. Ao resolver, a necessidade especial é apagada.
14. **Previsão de reparo:** no detalhe do painel, o bloco **"Previsão de reparo"** define, troca e **remove** a previsão; cada mudança aparece no **Histórico** do app, em tempo real.
15. **Resolver em lote:** no painel, aba **Por bairro**: veja as contagens e use **"Resolver todas do bairro"** (confirme no diálogo). Todas as denúncias em aberto do bairro viram **Resolvidas**, inclusive as ainda não atendidas, e o app atualiza.
16. **Indicadores:** a faixa no topo do painel mostra usuários cadastrados, denúncias registradas, em atendimento e resolvidas dos últimos 30 dias, com a taxa de resolução, e muda em tempo real.
17. **Perfil:** no app, aba **Perfil**: **"Editar meus dados"** (nome e telefone) e **"Excluir minha conta"** (pede a senha e a confirmação; uma denúncia em aberto continua aberta no painel como **"Conta excluída"**).

**Observações**
- No Expo Go o mapa funciona **sem chave** do Google Maps; no painel o mapa usa Leaflet com OpenStreetMap (também sem chave). `GOOGLE_MAPS_API_KEY` e as credenciais de push (FCM/APNs) ficam nos `.env.example` **sem valor** e só serão necessárias no *development build* (pendência PEN-04).
- Push remoto não funciona no Expo Go: é o último item do roadmap e exige *development build* (decisão D-03).
- O celular não enxerga `localhost`: use o IP da máquina na rede local em `EXPO_PUBLIC_API_URL` (ex.: `http://192.168.0.10:3000`).
- Os bairros do seed são **dados aproximados para fins de demonstração** (`apps/api/prisma/seed-data/bairros.ts`).

## Documentação

| Documento | Conteúdo |
|---|---|
| [01 – Visão e escopo](docs/01-visao-e-escopo.md) | Problema, objetivo, personas, escopo do MVP, **suposições e pendências** |
| [02 – Requisitos funcionais](docs/02-requisitos/requisitos-funcionais.md) | RF-001 a RF-036 |
| [02 – Requisitos não funcionais](docs/02-requisitos/requisitos-nao-funcionais.md) | RNF-001 a RNF-025 (ISO/IEC 25010) |
| [02 – Regras de negócio](docs/02-requisitos/regras-de-negocio.md) | RN-001 a RN-025 |
| [03 – Histórias de usuário](docs/03-historias-de-usuario.md) | US-001 a US-019 com Gherkin |
| [04 – Casos de uso](docs/04-casos-de-uso.md) | UC-01 a UC-09 |
| [05 – Telas e fluxos](docs/05-telas-e-fluxos.md) | Telas do Figma, links, navegação e **telas a criar** |
| [06 – Design system](docs/06-design-system.md) | Cores, tipografia, espaçamentos, componentes |
| [07 – Arquitetura](docs/07-arquitetura.md) | Visão geral, tempo real, pastas, estado e offline |
| [08 – Tecnologias](docs/08-tecnologias.md) | Tecnologias, justificativas e alternativas |
| [09 – Modelo de dados](docs/09-modelo-de-dados.md) | Entidades e diagrama ER |
| [10 – API](docs/10-api.md) | Endpoints, erros, **eventos WebSocket**, OpenAPI |
| [11 – Segurança e LGPD](docs/11-seguranca-e-lgpd.md) | Dados pessoais, bases legais, direitos, antiabuso |
| [12 – Acessibilidade](docs/12-acessibilidade.md) | Metas WCAG 2.2 AA |
| [13 – Estratégia de testes](docs/13-estrategia-de-testes.md) | Unitários, integração, E2E e cobertura |
| [14 – Roadmap e backlog](docs/14-roadmap-e-backlog.md) | Fases e backlog priorizado |
| [15 – Glossário](docs/15-glossario.md) | Termos do domínio |
| [16 – Plano da Fase 1](docs/16-plano-fase-1.md) | PRs, tarefas, testes e critérios do MVP |
| [17 – Plano do redesign](docs/17-plano-redesign.md) · [18 – Plano da Fase 2](docs/18-plano-fase-2.md) · [19 – Plano do painel](docs/19-plano-painel.md) | Design system v2 do app, etapas F2-0 a F2-9 e painel com a marca da operadora simulada |
| [ADRs](docs/adr/) | [0001 integração simulada](docs/adr/0001-integracao-simulada-com-operadora.md) · [0002 Socket.IO](docs/adr/0002-socketio-para-tempo-real.md) · [0003 monorepo](docs/adr/0003-monorepo-com-tres-aplicacoes.md) · [0004 JWT + RBAC](docs/adr/0004-autenticacao-jwt-com-rbac.md) · [0005 offline simples](docs/adr/0005-estrategia-offline-simples.md) |

## Contribuindo

Veja [CONTRIBUTING.md](CONTRIBUTING.md) (branches, Conventional Commits e Pull Requests) e o [CHANGELOG](CHANGELOG.md).

## Licença

[MIT](LICENSE)

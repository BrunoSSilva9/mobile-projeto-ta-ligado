# Regras de negócio

As decisões numeradas (`S-xx`) estão listadas em [01 – seção 8](../01-visao-e-escopo.md#8-decisões-e-pendências).

## Resumo

| ID | Regra |
|---|---|
| RN-001 | Papéis e criação de contas |
| RN-002 | Tipos de denúncia |
| RN-003 | Status da denúncia e "em aberto" |
| RN-004 | Transições de status permitidas |
| RN-005 | Cancelamento pelo cidadão |
| RN-006 | Uma denúncia em aberto por cidadão |
| RN-007 | Status do bairro |
| RN-008 | Estabilidade da rede na Home |
| RN-009 | Previsão de reparo |
| RN-010 | Justificativa de improcedência |
| RN-011 | Histórico de status (auditoria) |
| RN-012 | Localização e bairro |
| RN-013 | Anexos |
| RN-014 | Visibilidade dos dados |
| RN-015 | Prioridade por necessidade especial |
| RN-016 | Agrupamento e resolução em lote |
| RN-017 | Indicadores dos últimos 30 dias |
| RN-018 | Duplicidade de denúncias |
| RN-019 | Notificações |
| RN-020 | Consentimento |
| RN-021 | Abrangência e bairros fixos |
| RN-022 | Validação do cadastro |
| RN-023 | Protocolo |
| RN-024 | Exclusão de conta |
| RN-025 | Bairro do usuário |
| RN-026 | Retenção da necessidade especial |

## Regras

### RN-001 – Papéis e criação de contas
Existem dois papéis: `CIDADAO` e `OPERADOR`. O cadastro público cria **somente** `CIDADAO`. Contas `OPERADOR` são criadas por *seed* (sem cadastro público). Cada rota da API declara os papéis que aceita (RBAC).

### RN-002 – Tipos de denúncia
Toda denúncia tem um tipo obrigatório: `SEM_ENERGIA` ("Sem energia") ou `OSCILACAO` ("Oscilação"). Os textos de exemplo da lista do protótipo ("queda brusca", "falta de fase", "curto-circuito" etc.) são **descrição livre**, não tipos.

### RN-003 – Status da denúncia e "em aberto"
Status possíveis: `RECEBIDA`, `EM_ATENDIMENTO`, `RESOLVIDA`, `IMPROCEDENTE` (definidos pela operadora) e `CANCELADA` (definido pelo cidadão). Uma denúncia está **em aberto** quando o status é `RECEBIDA` ou `EM_ATENDIMENTO`. Os demais são **finais**.

### RN-004 – Transições de status permitidas (decisão S-01)

| De | Para | Quem |
|---|---|---|
| `RECEBIDA` | `EM_ATENDIMENTO` | Operador |
| `RECEBIDA` | `IMPROCEDENTE` | Operador (com justificativa, RN-010) |
| `RECEBIDA` | `CANCELADA` | Autor (RN-005) |
| `EM_ATENDIMENTO` | `RESOLVIDA` | Operador |
| `EM_ATENDIMENTO` | `IMPROCEDENTE` | Operador (com justificativa, RN-010) |

Estados finais não mudam. Qualquer outra transição é recusada (HTTP 422). Exceção única: resolução em lote (RN-016).

```mermaid
stateDiagram-v2
  [*] --> RECEBIDA
  RECEBIDA --> EM_ATENDIMENTO: operador
  RECEBIDA --> IMPROCEDENTE: operador (justificativa)
  RECEBIDA --> CANCELADA: autor
  EM_ATENDIMENTO --> RESOLVIDA: operador
  EM_ATENDIMENTO --> IMPROCEDENTE: operador (justificativa)
  RESOLVIDA --> [*]
  IMPROCEDENTE --> [*]
  CANCELADA --> [*]
```

### RN-005 – Cancelamento pelo cidadão
Somente o **autor** pode cancelar, e somente enquanto a denúncia estiver `RECEBIDA`. Depois que a operadora iniciar o atendimento, o cidadão não cancela.

### RN-006 – Uma denúncia em aberto por cidadão
Um cidadão pode ter no máximo **1** denúncia em aberto (RN-003). A regra é validada no serviço e reforçada por índice único parcial no banco. Cancelar ou ter a denúncia finalizada libera um novo registro.

### RN-007 – Status do bairro
O status do bairro considera apenas denúncias **em aberto** (`RECEBIDA` ou `EM_ATENDIMENTO`), nesta ordem de precedência:

1. Há ao menos 1 denúncia `SEM_ENERGIA` → **Sem luz** (vermelho `#BA1A1A`).
2. Senão, há denúncias e todas são `OSCILACAO` → **Oscilação** (âmbar `#CE8300`).
3. Senão (nenhuma em aberto) → **Normal / Restabelecido** (verde `#34A853`).

O status é **calculado**, não armazenado.

**Chip "Restabelecidos" da lista pública (T-04) (decisão S-21):** ocorrências que passaram a `RESOLVIDA` nas **últimas 24 horas**. "Sem luz" e "Oscilação" listam as ocorrências em aberto do respectivo tipo; "Todos" é a soma dos três chips.

### RN-008 – Estabilidade da rede na Home (decisão S-02)
"Rede Estável" quando o status do bairro do usuário é Normal; "Instável" quando é Sem luz ou Oscilação.

### RN-009 – Previsão de reparo (decisão S-03)
É um campo **opcional**, informado pelo operador na denúncia, e deve ser uma data/hora futura no momento do cadastro. Na tela de ocorrências, a previsão do bairro é a **menor previsão futura** entre suas denúncias em aberto; se não houver, o campo não aparece.

### RN-010 – Justificativa de improcedência
Marcar como `IMPROCEDENTE` exige justificativa (texto de 10 a 500 caracteres), exibida ao autor no detalhe.

### RN-011 – Histórico de status (auditoria)
Toda mudança de status (inclusive a criação, com `statusAnterior` nulo) gera um registro com: denúncia, status anterior, status novo, quem alterou (usuário e papel), justificativa (se houver) e data/hora. O registro é imutável e gravado na mesma transação da mudança (RNF-010). Desde a Fase 2, a definição, a troca e a **remoção da previsão de reparo** pelo operador também geram uma entrada no histórico (decisão S-60).

### RN-012 – Localização e bairro (decisão S-04)
- O GPS preenche logradouro e coordenadas; o usuário pode editar.
- O **bairro é obrigatório**, vindo da lista fixa (RN-021).
- Com o GPS negado, o envio continua com logradouro e bairro digitados/escolhidos; coordenadas ficam vazias.
- Não há validação de raio nem de distância entre GPS e endereço.
- Denúncia sem coordenadas aparece na lista, mas não no mapa por pino (o círculo do bairro continua refletindo-a).

### RN-013 – Anexos
Opcional; até **3 fotos** por denúncia, **5 MB** cada (decisão S-09). A API aceita **só JPEG**, conferido pelo conteúdo do arquivo; o app converte qualquer foto (da câmera ou da galeria) para JPEG e remove os metadados antes de enviar, e a API remove os metadados de novo (decisões S-49 e S-57). Vídeo não é aceito no MVP.

### RN-014 – Visibilidade dos dados

| Dado | Autor | Outros cidadãos | Operador |
|---|:-:|:-:|:-:|
| Tipo, bairro, rua, descrição, status, horário | ✔ | ✔ | ✔ |
| Protocolo, histórico, previsão, justificativa | ✔ | ✘ (só previsão do bairro, RN-009) | ✔ |
| Fotos | ✔ | ✘ | ✔ |
| Nome e telefone do autor | ✔ | ✘ | ✔ |
| Coordenadas exatas | ✔ | ✘ (só pinos aproximados, S-28) | ✔ |
| Pessoas no local, necessidade especial e detalhe | ✔ | ✘ | ✔ |

A lista pública usa uma projeção **anonimizada** (sem identificadores do autor). Os pinos públicos usam coordenadas arredondadas (3 casas decimais, ~110 m).

### RN-015 – Prioridade por necessidade especial
Denúncias com `necessidadeEspecial = true` são **prioritárias**: destaque visual no painel e ordenação no topo (antes das demais, e dentro do grupo da mais antiga para a mais recente). A resposta é **só Sim/Não, sem texto livre** (decisão S-46). O "Sim" só é aceito com o **consentimento específico** do autor (LGPD, art. 11, I), registrado com data; sem ele, a resposta não é enviada. A resposta não informada ou já apagada (RN-026) vale como não prioritária.

### RN-016 – Agrupamento e resolução em lote (decisão S-01)
O painel agrupa denúncias por bairro. O operador pode "Resolver todas do bairro": todas as denúncias **em aberto** daquele bairro passam a `RESOLVIDA`. É a única regra que permite `RECEBIDA → RESOLVIDA` direto. Cada denúncia gera seu próprio histórico (RN-011) e evento em tempo real. A ação exige confirmação.

### RN-017 – Indicadores dos últimos 30 dias
- **Usuários cadastrados:** total de cidadãos (acumulado).
- **Denúncias registradas:** criadas nos últimos 30 dias.
- **Em atendimento:** denúncias com status `EM_ATENDIMENTO` no momento.
- **Resolvidas:** denúncias que passaram a `RESOLVIDA` nos últimos 30 dias; a **taxa** é `resolvidas ÷ registradas` no período (limitada a 100%).

Os indicadores são exibidos **só no painel da operadora** (decisão S-52).

### RN-018 – Duplicidade de denúncias
Não há deduplicação automática. A mitigação é o limite de RN-006 e o **agrupamento por bairro** no painel (RN-016), onde o operador identifica vários relatos do mesmo problema. Confirmação de denúncias por vizinhos está **fora do MVP**.

### RN-019 – Notificações (decisão S-13)
Toda mudança de status feita pelo **operador** gera evento em tempo real e, quando há token válido, push ao autor. O cancelamento feito pelo próprio autor não gera push. Push é prioridade Should; o WebSocket é Must. WhatsApp está fora do escopo.

### RN-020 – Consentimento
O cadastro exige aceite dos Termos de Uso e da Política de Privacidade, que informam o compartilhamento com a Equatorial Pará. Guardam-se `consentimentoEm` e `versaoTermos`. Sem aceite, não há conta. Base legal: consentimento (LGPD, art. 7º, I).

### RN-021 – Abrangência e bairros fixos
O app atende **somente Marabá-PA**. Bairros e folhas vêm de uma lista fixa (*seed*) com os **102 bairros urbanos** de Marabá e as coordenadas (aproximadas) do centro, e não são criados por usuários (S-65).

### RN-022 – Validação do cadastro (decisão S-12)
Nome (2 a 100 caracteres), e-mail válido e único (sem diferenciar maiúsculas), senha com no mínimo 8 caracteres e igual à confirmação, telefone opcional no padrão brasileiro com DDD (ex.: `(94) 90000-0000`). **CPF e data de nascimento não são coletados.**

### RN-023 – Protocolo (decisão S-06)
Cada denúncia recebe um protocolo único legível no formato `TL-AAAA-NNNNNN` (ano e sequência de 6 dígitos), gerado no servidor.

### RN-024 – Exclusão de conta (decisão S-11)
Ao excluir a conta, numa transação, nome, e-mail, telefone, senha, tokens de push, fotos (arquivos e registros) e a resposta de necessidade especial são removidos; as denúncias e o histórico são mantidos **anonimizados** (sem vínculo com o autor). **Uma denúncia em aberto continua aberta**, porque a falta de energia pode ser real: o operador só perde o contato e vê "Conta excluída" (decisão S-50). A exclusão exige confirmação explícita no app.

### RN-025 – Bairro do usuário (decisões S-05 e S-62)
O bairro do usuário na Home (e a sugestão no formulário da denúncia) segue esta ordem, sempre limitada a um raio máximo de 15 km:
1. **Pelo nome do bairro no endereço do celular** (S-62): se a geocodificação reversa trouxe um nome de bairro e ele corresponde a um item da lista fixa (sem diferenciar acentos, maiúsculas, zeros à esquerda das folhas e prefixos como "Bairro" ou "Residencial"), esse é o bairro. Se o nome vale para mais de um item (ex.: "Nova Marabá" e suas folhas), fica o de centro mais próximo entre eles.
2. **Pelo centro mais próximo** das coordenadas do GPS (distância de Haversine), quando não veio nome ou ele não corresponde a nenhum bairro.

Fora do raio, o usuário escolhe o bairro manualmente. Ele também pode trocar o bairro sugerido a qualquer momento. Sem GPS, usa-se o último bairro escolhido (guardado só no dispositivo). O nome lido no endereço não é gravado.

### RN-026 – Retenção da necessidade especial (decisão S-47)
A resposta de necessidade especial e o registro do consentimento são **apagados** (passam a nulos) quando a denúncia chega a um status final (`RESOLVIDA`, `IMPROCEDENTE` ou `CANCELADA`), em qualquer caminho: mudança pelo operador, resolução em lote (RN-016) ou cancelamento pelo autor (RN-005). Depois disso a denúncia deixa de ser prioritária e o painel mostra que a informação foi apagada.

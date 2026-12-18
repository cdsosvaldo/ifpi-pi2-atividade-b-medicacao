# Painel de Medicação — Atividade B

Atividade prática de CRUD reativo (`MedicationOrder`) da disciplina **Programação para Internet II** (TEC.1052 — IFPI, ADS IV, Prof. Rogério Silva).

## Como executar

```bash
node -v            # Node 22 ou maior
npm install        # instala express, better-sqlite3, tsx e typescript
npm run db:reset   # cria database/prontuario.db com 3 prescrições fictícias
npm run check      # valida TypeScript (tsc --noEmit)
npm run dev        # sobe em http://localhost:3000
```

## Operações implementadas (C-R-R-D + Bônus)

| Operação | Rota | Status |
|---|---|---|
| Listar todas (+ filtro `?patientName=`) | `GET /api/medications` | `200` |
| Criar prescrição | `POST /api/medications` | `201`, `400` |
| Obter uma prescrição | `GET /api/medications/:id` | `200`, `404` |
| Remover / Suspender prescrição | `DELETE /api/medications/:id` | `204` (sem corpo), `404` |

### Checklist final (Slide 33)
- [x] `GET /api/medications` devolve os registros do banco com campos em `camelCase`
- [x] A lista aparece na tela vinda da API (com estado inicial de carregamento e contador)
- [x] Cadastrar pelo formulário grava no SQLite, atualiza a lista sem recarregar e desabilita o botão durante o envio
- [x] Clicar num cartão busca os detalhes por uma nova chamada `GET /api/medications/:id`
- [x] `GET /api/medications/9999` devolve `404` e a tela trata o erro (testável inclusive em `http://localhost:3000/#med/9999`)
- [x] Suspender remove do banco, responde `204` sem corpo, atualiza a lista e fecha o painel
- [x] Nenhum `fetch` fora de `public/js/api.js` e nenhuma decisão de negócio em `render.js`
- [x] Persistência real no SQLite mantida ao reiniciar o servidor

## Bônus implementados

1. **Filtro por paciente (`GET /api/medications?patientName=Ana`):** implementado no backend usando consulta parametrizada `WHERE patient_name LIKE ?`.
2. **Por que ordenar no SQL (`ORDER BY scheduled_at ASC`) e não no JavaScript?**
   Porque `scheduled_at` usa o formato ISO 8601 (`AAAA-MM-DDTHH:MM`), cuja ordem alfabética coincide com a cronológica — delegar a ordenação ao SQLite garante consistência para qualquer cliente da API e evita reordenar todos os registros em memória no navegador.

## Fechamento (Slide 36 — Pergunta de saída)

- **Operação mais direta vs. mais trabalhosa:** `GET /api/medications` e `DELETE /api/medications/:id` foram as mais diretas pela repetição limpa do padrão SQL parametrizado; o fluxo de detalhe (`GET /:id` + tratamento de `404` e delegação de eventos no `#detail-panel`) exigiu mais cuidado para não reaproveitar apenas a lista local e não tentar ler `.json()` no `204`.
- **Uso de IA:** Usada pontualmente para validar tipagem TypeScript, checar edge cases de `204 No Content` e revisar o tratamento de `notes` vazio como `NULL`, mantendo o escopo estrito sem bibliotecas extras.

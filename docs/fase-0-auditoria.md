# Fase 0 — Auditoria da base aprovada

Auditoria inicial realizada em 15/12/2026 na branch `codex/dosa-roadmap-dev`, criada a partir do backup visual do painel React.

## Preservação

- Branch de referência: `codex/backup-painel-react-2026-12-15`
- Commit de origem: `9f3ef12`
- Referências visuais: `screenshots/desktop` e `screenshots/mobile`
- Worktree de desenvolvimento: `/Users/rafs/.codex/worktrees/dosa-roadmap-dev/Dosa`
- A `main` continua separada e com suas alterações locais preservadas.

## Mapa atual

### Frontend React

Rotas públicas:

- `/`
- `/login`
- `/cadastro`

Rotas protegidas de cuidador:

- `/cuidador/dashboard`
- `/cuidador/pacientes`
- `/cuidador/agenda`
- `/cuidador/ajustes`

Rotas protegidas de paciente:

- `/paciente/home`
- `/paciente/historico`
- `/paciente/ajustes`

Componentes compartilhados identificados:

- `MedicationContext` concentra sessão, pacientes, medicamentos e ações de dose.
- `CaregiverShell` concentra cabeçalho, paciente ativo, navegação e modal de medicamento.
- `CaregiverNavigation` e `PatientNavigation` concentram as barras inferiores.
- `UI.tsx` concentra logo, cartões, botões, estados e badges.

### Backend Laravel

O backend expõe autenticação de cuidador, autenticação por código/PIN de paciente, pacientes, medicamentos, confirmação e adiamento de dose. As rotas estão em `backend/routes/api.php`.

O banco atual contém `users`, `patients`, `medications`, `dose_logs` e tokens Sanctum.

## Testes executados

- Frontend: `npm --prefix frontend test` — 5 testes aprovados.
- Backend: `php artisan test` — 13 testes e 111 asserções aprovados.

## Lacunas que orientam a Fase 1

1. `Patient` é um registro dependente de `User` e ainda não existe um `HealthProfile` independente de pessoa ou animal.
2. O cadastro é direto e não possui fluxo multi-etapas com objetivos e primeiros passos.
3. O acesso de paciente usa código `DOSA-` de seis caracteres mais PIN de seis dígitos. Ainda não há QR Code, ativação de dispositivo, expiração ou revogação de dispositivos.
4. Não existem vínculos entre contas, convites ou permissões por perfil e tratamento.
5. `Medication` representa medicamento e rotina ao mesmo tempo, com apenas um `schedule_time`. Ainda não existe `Treatment`, versões, vigência ou múltiplos horários.
6. `DoseLog` registra uma ação, mas não existe uma ocorrência datada que diferencie horário programado, horário informado e horário do lançamento.
7. O histórico do paciente mostra o estado corrente e informa que datas e horários ainda não estão disponíveis.
8. Não existem bem-estar, notificações, alarmes, painel profissional ou perfis de animais.

## Critério de saída da Fase 0

A base foi restaurada em branch isolada, as referências visuais estão versionadas, os testes existentes passaram e as limitações estruturais estão registradas. A próxima entrega deve modelar identidade, perfis de saúde e vínculos sem alterar a referência de backup.

# Dosa — Roadmap de desenvolvimento

Plano de 15/12/2026. A referência visual e funcional é o painel React aprovado na porta 5173, com API Laravel. O commit anterior à inclusão deste documento preserva essa base. Os itens abaixo orientam o desenvolvimento futuro. Marcar cada entrega após validação.

## Decisões de produto

- Uma conta reúne o uso pessoal, familiar, profissional e como tutor. Os vínculos definem o acesso. O cadastro orienta os primeiros passos sem impor um modo de usuário.
- Preservar o visual, os componentes, os ajustes e as interações originais. Manter a navegação consistente em desktop e celular, sem alternadores de modo no cabeçalho.
- Manter o uso solo e familiar gratuito. Cobrança e exportação de relatórios em PDF ficam fora do escopo.
- Preservar separadamente a orientação profissional, a rotina programada e a administração informada. O relatório deve servir para consulta na tela e captura de tela.

## Checkpoint de implementação

Até o commit atual, a branch já contém perfis de saúde de pessoa e animal, cadastro guiado em três etapas, convites por e-mail, permissões de perfil e por tratamento, tratamentos com múltiplos horários, ocorrências datadas, histórico em grade, registros de bem-estar, relatório consolidado, versionamento de alterações, painel profissional, QR Code com login restrito ao perfil dependente, preferências de notificação e base PWA. Os itens restantes continuam listados nas fases abaixo e ainda não são considerados concluídos.

| Versão | Fases | Entrega |
| --- | --- | --- |
| v0.1 | 0–3 | Contas, dependentes, cadastro e vínculos |
| v0.2 | 4–6 | Tratamentos, rotina e navegação para pacientes e familiares |
| v0.3 | 7–9 | Relatórios, bem-estar e lembretes |
| v1.0 | 10–12 | Profissionais, animais e validação completa |

## Fase 0 — Preservação e auditoria · Crítica

- [x] Preservar o painel React e o backend Laravel em uma branch de backup.
- [x] Validar restauração em ambiente limpo e criar branch isolada de desenvolvimento.
- [x] Mapear telas, rotas, componentes reutilizáveis, banco de dados, bugs e fluxos incompletos.
- [x] Registrar referências visuais de desktop e celular e executar os testes da base.

Registro detalhado: [fase-0-auditoria.md](fase-0-auditoria.md).

Aceite — Restaurar a versão aprovada e reproduzir os fluxos originais.

## Fase 1 — Identidade e perfis de saúde · Crítica

Progresso inicial: a branch já contém `HealthProfile`, relacionamentos de cuidado, permissões de perfil, perfis de animais e perfis dependentes com acesso por código de nove caracteres. A migração de dados legados, o QR Code visual e a ativação de dispositivos continuam nesta fase.

- [ ] Unificar a identidade em User e separar os dados de saúde em HealthProfile.
- [x] Permitir perfil pessoal inativo, perfis dependentes e estrutura para animais.
- [x] Definir propriedade, responsabilidade e autorização no servidor. A auditoria de ações clínicas ainda precisa ser ampliada.
- [ ] Migrar dados mantendo relacionamentos e históricos existentes.

Aceite — Uma conta acessa seu perfil e vários perfis autorizados sem duplicar identidades.

## Fase 2 — Cadastro e autenticação · Crítica

- [x] Guiar o cadastro por dados pessoais, objetivos múltiplos, personalização e primeiros passos.
- [ ] Oferecer cadastro opcional de dependente e primeiro tratamento. Permitir pular etapas opcionais, mostrar progresso e erros acessíveis.
- [ ] Unificar login por e-mail e senha, verificação de e-mail, recuperação de senha e persistência de sessão.
- [x] Gerar QR Code e código aleatório de nove caracteres alfanuméricos sem ambiguidades.
- [ ] Implementar leitura pela câmera, entrada manual, expiração, uso único e geração de novo código.
- [ ] Listar e revogar dispositivos. Permitir que o dependente assuma o perfil em conta própria mediante autorização, preservando o histórico.

Aceite — Ativar por cada método, rejeitar reutilização e encerrar acesso ao revogar o dispositivo.

## Fase 3 — Vínculos e permissões · Crítica

- [x] Convidar familiares, cuidadores e profissionais por e-mail. Aceitar, editar e revogar já existem na API. A interface de convites pendentes e o link/QR de convite continuam.
- [ ] Permitir múltiplos cuidadores e vínculos recíprocos independentes.
- [x] Criar a primeira central de cuidados com perfis pessoais, dependentes e animais e convite inicial.
- [ ] Oferecer predefinições para acompanhar, ajudar, gerenciar e exercer acompanhamento médico, além de configuração personalizada.
- [x] Modelar permissões de tratamento para leitura (READ), registro de doses (ADMINISTER) e edição (WRITE). Falta a tela de edição granular.
- [ ] Por perfil, controlar criação de tratamentos, leitura e registro de bem-estar, acesso a tratamentos futuros, vínculos e dispositivos.
- [ ] Separar autorização para receber avisos das preferências de quem os recebe. Aplicar permissões também a histórico, relatórios e notificações.

Aceite — Uma irmã convidada registra doses de um tratamento sem conseguir editá-lo ou consultar outro. Revogar o vínculo encerra o acesso.

## Fase 4 — Tratamentos e medicamentos · Crítica

- [x] Cadastrar nome, objetivo, vigência, responsável, status e observações do tratamento pela API.
- [ ] Associar um ou mais medicamentos com dosagem, quantidade, unidade, frequência, horários e instruções.
- [ ] Suportar tratamento contínuo ou com duração definida e cadastro simplificado de medicamento individual.
- [x] Programar múltiplos horários diários. Dias da semana e intervalos continuam.
- [ ] Criar, consultar, editar, pausar, retomar, encerrar e preservar tratamentos encerrados.
- [x] Versionar alterações com autor, data, motivo, vigência e snapshots anteriores e novos. A comparação visual continua.
- [ ] Preservar a orientação profissional original e suas revisões. Permitir personalização da rotina pelo paciente e destacar divergências.
- [ ] Notificar envolvidos autorizados e solicitar ciência do paciente ou responsável antes de aplicar a nova orientação à rotina.

Aceite — Uma mudança futura preserva o que estava previsto e registrado em cada data anterior.

## Fase 5 — Rotina e administração de doses · Crítica

- [x] Gerar ocorrências individuais por data e exibir o histórico diário.
- [ ] Distinguir dose agendada, disponível, atrasada, tomada, não tomada e cancelada. Falta de confirmação não comprova que a dose foi omitida.
- [ ] Registrar tomada, ausência informada e motivo. Permitir adiar lembrete, lançar retroativamente e corrigir com auditoria.
- [ ] Distinguir horário programado, horário informado da tomada e horário do lançamento. Identificar o autor.
- [ ] Sincronizar cuidadores e impedir duplicidade em confirmações simultâneas.

Aceite — Dois cuidadores veem o mesmo registro e uma confirmação concorrente não duplica a dose.

## Fase 6 — Navegação e experiência integrada · Alta

- [ ] Validar a proposta de navegação estável com Início, Cuidados, Agenda e Ajustes.
- [ ] Adaptar Início aos vínculos, mostrando rotina própria, próxima dose, acompanhamentos e alertas relevantes.
- [ ] Reunir perfil pessoal, dependentes, familiares, animais e profissionais em Cuidados.
- [ ] Consolidar agenda diária e mensal com filtros por perfil e tratamento e indicadores de administração.
- [ ] Preservar Ajustes original e integrar conta, acessibilidade, notificações, privacidade, permissões e dispositivos.

Aceite — Percorrer todas as abas, abrir perfis e voltar sem trocar a barra de navegação ou perder o contexto.

## Fase 7 — Histórico e relatórios · Alta

- [x] Criar grade diária inspirada nas contribuições do GitHub com detalhes por dia.
- [ ] Distinguir confirmação completa, parcial, ausente, dias sem doses e datas futuras com textos ou ícones além de cores.
- [ ] Exibir adesão, doses previstas, confirmadas, atrasadas e sem confirmação, horários, quantidades e autoria.
- [ ] Comparar orientação, programação e administração e indicar mudanças de versão.
- [ ] Disponibilizar visão legível para consulta e captura de tela durante e após o tratamento, com período visível.

Aceite — Consultar um dia com várias doses e identificar o medicamento, os horários e quem registrou cada tomada.

## Fase 8 — Bem-estar · Alta

- [x] Oferecer registro opcional de bem-estar no histórico, sem bloquear a tomada.
- [ ] Permitir registro manual, escala de cinco níveis e observações opcionais.
- [ ] Mostrar histórico, gráfico de evolução e comparação temporal com a adesão no relatório.
- [ ] Respeitar permissões específicas de compartilhamento.

Aceite — Pular a pergunta preserva a confirmação e permite registrar o bem-estar depois.

## Fase 9 — Notificações e alarmes · Alta

- [ ] Lembrar o paciente no horário e após atraso sem confirmação. Permitir adiar e configurar avisos de alterações e encerramento.
- [ ] Configurar avisos de confirmação, atraso, dose não tomada e mudanças por paciente para cuidadores autorizados.
- [x] Preparar PWA, service worker e opt-in de notificações do navegador. Entrega real, processamento em segundo plano, fusos, deduplicação e cancelamento continuam.
- [ ] Avaliar e implementar integrações nativas disponíveis para alarmes. Documentar limitações por plataforma.
- [ ] Validar em aparelhos Android e iOS, inclusive com tela bloqueada e aplicativo fechado.

Aceite — Verificar entrega real e demonstrar que uma confirmação interrompe lembretes pendentes.

## Fase 10 — Profissionais de saúde · Alta

- [ ] Cadastrar e verificar informações profissionais, especialidade e registro. Exigir vínculo autorizado.
- [x] Listar tratamentos compartilhados em um primeiro painel profissional e permitir alterações autorizadas versionadas.
- [ ] Mostrar histórico desde a última consulta e permitir observações de acompanhamento.
- [ ] Permitir criação e alteração autorizada de orientações, justificativas, comparação de versões e acompanhamento da ciência do paciente.

Aceite — O profissional altera apenas tratamentos autorizados e acompanha a resposta do paciente sem apagar versões anteriores.

## Fase 11 — Animais de estimação · Média

- [x] Criar perfis animais com espécie, tutor e cuidadores compartilháveis. Foto, raça, idade e peso continuam na interface.
- [ ] Reutilizar tratamentos, medicamentos, administração compartilhada, histórico e notificações.
- [ ] Permitir vínculo veterinário e relatório do animal.

Aceite — Um tutor gerencia sua rotina e a do animal com uma conta, mantendo históricos separados.

## Fase 12 — Qualidade, acessibilidade e segurança · Crítica

Aplicar estes controles em cada fase e repetir a revisão completa antes da v1.0.

- [ ] Validar contraste, teclado, leitores de tela, ampliação de texto, áreas de toque e leitura em voz alta.
- [ ] Oferecer interface simplificada e preferências de acessibilidade persistentes.
- [ ] Testar isolamento entre contas, combinações de permissões, revogação, auditoria e proteção de dados sensíveis.
- [ ] Revisar requisitos da LGPD e testar recuperação de conta, backup e restauração.
- [ ] Testar celulares pequenos e convencionais, tablets, desktop, ambas as orientações e diferentes navegadores.

Aceite — Registrar resultados, corrigir regressões e documentar limitações que ainda dependem de validação.

## Ciclo de entrega

1. Analisar o código existente e definir os cenários de aceite.
2. Modelar dados e implementar API e interface React conforme a fase.
3. Executar testes automatizados e validar fluxos no navegador em desktop e celular.
4. Verificar permissões, acessibilidade e regressões visuais e funcionais.
5. Corrigir problemas, repetir os testes e registrar evidências.
6. Atualizar este checklist e criar um checkpoint Git antes de avançar.

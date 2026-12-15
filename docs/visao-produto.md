# Visão de produto do Dosa

O Dosa ajuda uma pessoa a organizar seu tratamento, registrar o que tomou e levar esse histórico à consulta. O acompanhamento por familiares é opcional.

## Uso solo e cuidado compartilhado

- No uso solo, a pessoa cria seus tratamentos, ajusta preferências, registra tomadas e consulta o próprio histórico.
- No cuidado compartilhado, a pessoa ou o responsável convida familiares e controla o acesso. Cada registro identifica quem informou a tomada. O familiar vê quais itens precisam de atenção e pode receber avisos configuráveis.
- A tela de tomada privilegia nome, apresentação, quantidade, instruções cadastradas e foto opcional da embalagem. A cor é um apoio. Para quem compartilha o cuidado, a tela oferece contato direto com o familiar.
- O painel mostra próximas doses e doses sem confirmação, com a agenda completa abaixo.

## Tratamento e histórico

O medicamento identifica o produto. O tratamento registra como um perfil usa aquele medicamento, com quantidade por tomada, instruções, vigência e horários. A dose programada identifica uma tomada específica. Mudanças de horário valem a partir da data escolhida e preservam o histórico. O primeiro recorte inclui vários horários diários por tratamento.

O relatório fica disponível durante e após o tratamento. Na tela, uma grade inspirada no calendário de contribuições do GitHub mostra os dias por tratamento. Cada dia abre a lista de tomadas e seus horários, inclusive quando há mais de uma no mesmo dia. Usar texto ou ícones junto com as cores para distinguir registros completos, parciais, sem confirmação e dias sem dose prevista.

Para consulta, oferecer uma tela de acompanhamento com período, medicamentos, quantidades cadastradas, horários previstos e horários informados de tomada. Quando um registro for lançado depois, distinguir a hora informada da hora do lançamento. Indicar quem registrou e explicitar doses sem confirmação. A tela deve ser legível em capturas, com o período visível.

## Médico e modelo comercial

O modo solo e o cuidado entre paciente e familiares são gratuitos. O primeiro plano pago é contratado pelo médico e dá acesso a um painel para acompanhar vários pacientes. O paciente convida o médico ou aceita seu convite, escolhe o que compartilhar e pode revogar o acesso. O médico consulta os dados compartilhados. O paciente e os familiares autorizados continuam responsáveis pelos registros da rotina.

O painel profissional reúne tratamentos, registros de tomadas e evolução de bem-estar por paciente. A hipótese comercial é que um resumo desde a última consulta economiza tempo na revisão do histórico. Validar com médicos usando dados fictícios e testar uma assinatura mensal por profissional com uma faixa de pacientes acompanhados.

## Bem-estar

Oferecer uma pergunta opcional após uma confirmação, no máximo uma vez por dia, com cinco opções rotuladas e um comentário opcional. Permitir responder também pela tela de hoje para registrar dias em que nenhuma tomada foi confirmada. Guardar data e hora e mostrar a sequência ao lado do histórico de medicamentos, com pontos distintos para dias sem resposta. O gráfico representa o relato da pessoa. Serve para contextualizar a conversa em consulta, sem atribuir alterações ao medicamento.

## Alarmes e notificações

A programação da dose orienta o lembrete inicial. Um aviso posterior pode ser enviado se a dose continuar sem confirmação. Confirmar cancela avisos pendentes daquela dose. No cuidado compartilhado, o familiar pode escolher receber confirmações em resumo ou em tempo real e receber avisos de doses sem confirmação após um intervalo configurado.

O Laravel com Blade pode evoluir para PWA com Web Push. Para alarmes locais do sistema, avaliar um aplicativo móvel com integração nativa e permissões da plataforma. A entrega do lembrete e o registro da tomada são eventos distintos.

## Animais

A mesma estrutura pode atender um perfil animal administrado por um tutor. A experiência usa termos próprios, como tutor e administração registrada, e o relatório pode ser levado ao veterinário. Considerar essa expansão depois de validar os fluxos solo e compartilhado.

## Sequência proposta

1. Tratamento com vários horários, uso solo e registro por dose.
2. Histórico em grade, visão para consulta e registro diário de bem-estar.
3. Lembretes e participação gratuita de familiares com acesso delegado.
4. Piloto do painel profissional pago com compartilhamento limitado por paciente.
5. Avaliação de alarmes nativos e teste de demanda com tutores.

# Frontend DOSA

Interface em React + TypeScript + Vite, com **Tailwind CSS 4** e **daisyUI 5** (tema `dosa`, definido em `src/index.css`). A navegação usa o componente `dock`; formulários, botões, cards, badges, modal, progresso e toggles vêm do daisyUI.

Execute `npm install` e `npm run dev` em `frontend/`. A API padrão é
`http://127.0.0.1:8000/api`; para alterá-la, defina `VITE_API_URL` no ambiente
ou em `.env.local` e reinicie o Vite. O CORS atual do backend permite somente
`http://localhost:5173` e `http://127.0.0.1:5173`.

Execute `npm test` para os testes do cliente HTTP e `npx tsc --noEmit && npm run
build` para verificar a tipagem e a compilação.

Configure, migre e inicie o backend conforme [suas instruções](../backend/README.md).
O botão de demonstração preenche as credenciais do seeder local; o usuário
precisa confirmar o login. Novas contas começam sem pacientes: cadastre um em
**Meus Pacientes** e selecione-o para adicionar medicamentos.

O token e os dados básicos da conta ficam no `localStorage`; isso os expõe a
scripts executados na origem (XSS). Não use dados reais sem revisar a estratégia
de sessão, segurança e privacidade. O modo paciente é uma visualização da conta
de cuidador, não uma conta independente ou vínculo por convite.

A API atual não fornece histórico de doses, data da ocorrência, recorrência,
controle de estoque ou atualizações em tempo real. O status persiste até ser
alterado no backend e não reinicia diariamente; não use o sistema para orientar
cuidados reais ou tomar decisões clínicas.

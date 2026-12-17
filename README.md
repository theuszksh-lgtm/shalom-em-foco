# Shalom em Foco

## O que é

Plataforma de fotografia para retiros e acampamentos de jovens da Comunidade Católica Shalom.

## Para quem serve

Equipes de comunicação e fotografia de retiros da Comunidade Católica Shalom e participantes que desejam acessar os registros do evento.

## Objetivo

Centralizar registros fotográficos e facilitar o trabalho da equipe de comunicação, permitindo organizar fotos por dia e disponibilizá-las aos participantes.

## Funcionalidades

Identificadas no código (sem teste de execução nesta revisão):

- Galeria responsiva com filtro pelos cinco dias.
- Visualização ampliada e navegação por teclado.
- Download individual e compartilhamento móvel quando suportado.
- Estados de carregamento, erro e galeria vazia.

### Próximos passos

- Validar upload, permissões e armazenamento de ponta a ponta.
- Avaliar busca de fotos com consentimento e proteção de dados.

## Desenvolvimento e transparência

Projeto original da plataforma; desenvolvimento individual. Projeto iniciado com auxílio do Lovable e mantido via GitHub.

## Autoria e manutenção

Matheus — responsável pela concepção, direção visual, definição dos requisitos, ajustes e manutenção do projeto. Participação no desenvolvimento estimada pelo autor em 70%, com assistência de IA; não é uma métrica auditada de linhas de código. O Lovable auxiliou na estrutura inicial.

## Tecnologias

React 19, TypeScript, Vite, TanStack Start/Router e Tailwind CSS, Supabase e TanStack Query (dependências verificadas no package.json).

## Como rodar localmente

Instale Node.js e npm e execute:

```bash
git clone https://github.com/theuszksh-lgtm/shalom-em-foco.git
cd shalom-em-foco
npm install
npm run dev
```

## Segurança e uso de materiais

Configure serviços externos, quando necessários, por variáveis de ambiente locais. Nunca publique tokens, senhas, chaves privadas ou arquivos .env com segredos. Utilize apenas fotografias, fontes, logotipos e elementos gráficos autorizados, respeitando direitos autorais, consentimento e privacidade das pessoas fotografadas.

Este projeto individual foi iniciado com auxílio do Lovable; isso não implica autoria ou endosso institucional da Comunidade Católica Shalom.

## Configuração de ambiente

Configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` com os dados do seu próprio projeto Supabase. O servidor também pode usar `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY`. Nunca use uma chave secreta ou service role em variáveis VITE_. Configure as políticas de acesso e armazenamento antes de utilizar dados reais.

## Como contribuir

Abra uma issue descrevendo a proposta, crie uma branch, execute npm run lint, npm run test e npm run build e envie um pull request. Não inclua dados pessoais ou materiais sem autorização.

## Licença

O código próprio que o mantenedor tem direito de licenciar é disponibilizado sob a [licença MIT](LICENSE). Fotografias, fontes, logotipos, marcas, artes institucionais e demais materiais de terceiros não estão abrangidos por essa licença e permanecem sujeitos às respectivas autorizações e licenças. Dependências mantêm suas licenças originais.

## Demonstração

[Versão web do Acamps](https://acamps2k27.vercel.app) — endereço informado pelo mantenedor; disponibilidade não verificada nesta revisão.

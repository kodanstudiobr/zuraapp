# Zura

Aplicação web do Zura — conteúdos exclusivos, conhecimento que restaura.

## Tecnologias

- React + TypeScript
- Vite
- Tailwind CSS v4
- React Router
- Lucide React

## Requisitos

Node.js 20.19+ ou 22.12+.

## Desenvolvimento

```bash
npm install
npm run dev
```

## Verificação de produção

```bash
npm run lint
npm run build
npm run preview
```

## Organização

- `src/components/layout`: estrutura global, cabeçalho e layout.
- `src/components/navigation`: navegação reutilizável.
- `src/pages`: páginas/rotas da aplicação.
- `src/routes`: configuração de rotas.
- `src/styles`: estilos globais e tokens visuais.

A camada de dados e a integração com Supabase serão adicionadas em uma etapa posterior.

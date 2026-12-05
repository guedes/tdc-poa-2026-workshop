---
name: auditor
description: Auditoria geral de segurança do código e do projeto. Use para revisar segurança.
---

# Skill: auditor

Auditoria de segurança do código e do projeto.

## Quando usar
- Antes de publicar ou compartilhar.
- Após mudanças significativas.

## Foco
- XSS/injeção de HTML.
- Persistência insegura (localStorage).
- Validação de entrada.
- Permissões e dependências.

## Processo
1. Ler o código (app/, tests/).
2. Reportar achados por severidade (crítico, alto, médio, baixo) com arquivo e linha.
3. Sugerir correções (não aplicar).

# Agenda de Salas · FACC

Demonstração independente de uma agenda acadêmica. Não é um serviço oficial.

## Como testar

1. Abra a [demo](https://saraingridsousa.github.io/agenda-salas-facc/).
2. Use o ícone da secretaria e digite a senha de demonstração `FACCUFJF` e clique em **Entrar**.
3. Crie ou edite uma reserva, escolha a cor e salve. A escolha aparece no dia, na semana e no resumo do mês.
4. Em uma reserva recorrente, use **Aplicar a** para decidir se a mudança vale para uma ocorrência, para as próximas ou para toda a série.

A agenda traz dados ilustrativos, busca de disponibilidade e controle de chaves. A senha da demo é pública, verificada no navegador e não oferece autenticação real. O site não envia os dados digitados a servidores. Não use como controle oficial nem cadastre informações reais: a edição afeta somente o armazenamento local do navegador.

Para rodar localmente, sirva a raiz com `python -m http.server 8000`. Para validar a paleta, use `node --test tests/cores.test.cjs`.

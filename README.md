# Agenda de Salas · FACC

Demonstração independente de uma agenda acadêmica. Não é um serviço oficial.

## Como testar

1. Abra a [demo](https://saraingridsousa.github.io/agenda-salas-facc/).
2. Use o ícone da secretaria e digite a senha de demonstração `FACCUFJF` e clique em **Entrar**.
3. Crie ou edite uma reserva. Em **Professor ou responsável**, digite parte do nome (com ou sem acentos) e escolha uma sugestão. Depois escolha a cor e salve. A escolha aparece no dia, na semana e no resumo do mês.
4. Em uma reserva recorrente, use **Aplicar a** para decidir se a mudança vale para uma ocorrência, para as próximas ou para toda a série.

Na agenda de **Dia** e **Semana**, escolha **Dia inteiro**, **Manhã** (07h–12h), **Tarde** (12h–18h) ou **Noite** (18h–23h). Uma reserva que cruza a troca de turno aparece nos dois. A coluna das salas e a busca mostram o bloco; os blocos pré-carregados são ilustrativos. No cadastro de sala, o bloco aceita letras ou nomes de outros setores.

Em **Buscar sala livre**, **Por dia** mostra as faixas disponíveis por sala entre 07h e 23h. **Por horário** confere se uma sala está livre durante todo o intervalo na data escolhida. Se o fim for igual ou anterior ao início, o campo é limpo. Opções de repetição aparecem apenas ao criar uma reserva. Ambos aceitam capacidade mínima. Na Secretaria, clique em um horário livre para preencher uma nova reserva.

A agenda traz dados ilustrativos, busca de disponibilidade e controle de chaves. A senha da demo é pública, verificada no navegador e não oferece autenticação real. O site não envia os dados digitados a servidores. Não use como controle oficial nem cadastre informações reais: a edição afeta somente o armazenamento local do navegador.

As sugestões incluem uma seleção de nomes publicados pela UFJF em [Ciências Administrativas](https://www2.ufjf.br/facc/institucional/departamentos-2/?idDepartamento=81&page=docentes) e [Finanças e Controladoria](https://www2.ufjf.br/facc/institucional/departamentos-2/?page=docentes&idDepartamento=125), além de [um docente cuja posse foi anunciada em dezembro de 2026](https://www2.ufjf.br/noticias/2026/12/01/ufjf-da-posse-a-novo-professor-da-faculdade-de-administracao-e-ciencias-contabeis/). São sugestões, não uma lista completa ou sincronizada. Nenhum desses docentes é vinculado às reservas pré-carregadas.

Para rodar localmente, sirva a raiz com `python -m http.server 8000`. Para testar a paleta, a busca de responsáveis, a disponibilidade e a divisão de turnos, use `node --test tests/*.test.cjs`.

## Registro de devoluções

A demonstração no GitHub Pages não envia dados a uma planilha e não exibe histórico de devoluções. Para testar o registro automático com uma planilha privada, siga o [guia da versão privada](integracao-sheets/README.md).

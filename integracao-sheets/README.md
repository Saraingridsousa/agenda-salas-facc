# Teste privado de devoluções no Google Sheets

O GitHub Pages é uma demonstração pública e não envia dados. A versão privada usa o Google Apps Script para gravar a devolução no Sheets. Use **dados fictícios** no teste.

1. Crie uma planilha privada com a aba `Devoluções`. Na linha 1, use: ID da devolução | Sala e bloco | Categoria | Responsável ou projeto | Retirada por | Retirada em | Devolução em. Ajuste o fuso para São Paulo.
2. Gere a página da versão privada a partir da raiz: `python integracao-sheets/empacotar.py /tmp/Index.html`.
3. No [Google Apps Script](https://script.google.com/), crie um projeto privado. Copie o conteúdo de `Code.gs` no arquivo de script e crie um arquivo HTML chamado `Index` com o conteúdo de `Index.html` gerado.
4. Em **Configurações do projeto > Propriedades do script**, defina `PLANILHA_ID` (o trecho entre `/d/` e `/edit` na URL da planilha) e `EMAIL_AUTORIZADO` (seu e-mail Google). Não coloque os valores no GitHub.
5. [Implante como aplicativo da Web](https://developers.google.com/apps-script/guides/web) escolhendo **Executar como: eu** e **Quem pode acessar: somente eu**. Autorize com a mesma conta Google, sem mudar o compartilhamento da planilha. Não use acesso público.
6. Abra a URL privada `/exec`, entre na Secretaria, registre uma retirada fictícia e confirme a devolução. A chave só sai da lista de retiradas depois de o servidor confirmar a gravação. Confira a nova linha em **Devoluções**.

Uma tentativa repetida com o mesmo ID não duplica a linha. Neste teste, só o registro de devoluções vai para o Sheets; as retiradas e reservas continuam no navegador, sem sincronização entre computadores. Não use para operação real.

# Site lukeoptimizer.online (11.0.1: licença mensal de R$ 39,90)

O site é feito só de arquivos: HTML, CSS, JavaScript, imagens e dois JSON. Ele não usa servidor, banco
de dados, conta nem compilação, e funciona em qualquer hospedagem de arquivos (GitHub Pages, Cloudflare
Pages ou cPanel). O app é vendido como licença mensal (R$ 39,90, 1 computador, o mês conta da ativação,
sem cobrança automática). O botão "Comprar com Pix" leva à loja do servidor de licenças
(`https://licencas.lukeoptimizer.online/comprar`, `servidor-licencas/API-V2.md`); o site só aponta para
ela. Publique estes textos só com a loja aberta (`LUKE_V2_VENDAS=1` e as chaves Pix no servidor) e com
o preço igual ao da oferta ativa no painel. Se o preço mudar, troque todas as ocorrências de `39,90` e
`39.90` nas quatro páginas: o botão do topo, o cartão do plano, a pergunta do preço, o fecho, a barra de
compra do celular (que também está nas duas páginas de novidades) e o JSON-LD do topo das páginas
iniciais. Visual: `pro.css` (11.0.1, identidade grafite;
substituiu `site.css`, `identity.css` e `grafite.css`). O `explorer.js` não é mais carregado por nenhuma
página; fica na pasta só porque o CI confere a sintaxe dele (`.github/workflows/build.yml`), e sai junto
com essa linha numa mudança que já mexa no app.

## O que vai para o ar

- Tudo desta pasta, menos este `LEIA-ME.md`.
- `atualizacao.json` (na raiz) e, só no gratuito, `downloads/LukeOptimizer-<versão>.exe`. Os dois
  saem do `COMPILAR-RELEASE.cmd`. O exe pago não vai para o site (veja abaixo).

O `COMPILAR-RELEASE.cmd` já monta tudo junto em `release\site\` e em
`release\LukeOptimizer-<versão>-site.zip`: os arquivos do site, o exe em `downloads\` e o aviso na raiz,
todos da mesma compilação (no pago, sem o exe). **Não publique o aviso antes de o exe estar no lugar**:
no gratuito, em `downloads\`; no pago, no servidor de licenças.

O app lê `https://lukeoptimizer.online/atualizacao.json` para saber se há versão nova (esse endereço vai
dentro do exe). Por isso o domínio precisa continuar o mesmo, em qualquer hospedagem.

## Situação em 08/11/2026

- O site está no ar pelo **GitHub Pages**, no repositório público `morphinelover/lukeoptimizer-site`
  (só o site, o exe e o aviso de versão; o código do app continua privado), com HTTPS obrigatório. O
  certificado é do GitHub e se renova sozinho.
- O domínio `lukeoptimizer.online` é da **Spaceship**, com renovação automática ligada; vence em
  **27/09/2027**. O DNS tem os 4 registros A do GitHub Pages (`185.199.108.153` a `185.199.111.153`) e o
  CNAME `www` → `morphinelover.github.io`.
- O e-mail do domínio é da **Spacemail** (registros MX `mx1.spacemail.com` e `mx2.spacemail.com`, o TXT
  `v=spf1 include:spf.spacemail.com ~all` e o DKIM `spacemail._domainkey`). Não apague esses registros.
- Para publicar uma versão nova no GitHub Pages: no repositório `lukeoptimizer-site`, **Add file →
  Upload files** com o conteúdo de `release\site\` (o exe vai na pasta `downloads`).
- Desde 16/12/2026 o site vende a licença mensal (R$ 39,90) e o exe distribuído é o **pago** (compilado com
  `licenciamento.json`). A loja é a do servidor de licenças na Oracle
  (`https://licencas.lukeoptimizer.online/comprar`, `servidor-licencas/ORACLE-CLOUD.md`), com o Pix da
  MisticPay conferido de ponta a ponta. Publicar um aviso de versão gratuito de novo faria quem tem o pago
  receber o gratuito como atualização: compile sempre com o `licenciamento.json` na raiz.
- O site não tem botão de download nem o exe pago. Só o servidor de licenças entrega o exe: na página
  do pedido pago, junto com a chave, e para o app com licença válida, na atualização automática (o
  `atualizacao.json` aponta para `https://licencas.lukeoptimizer.online/api/v2/app`). O
  `COMPILAR-RELEASE.cmd` põe o exe em `release\servidor\`; copie-o para o servidor (passo 11 de
  `servidor-licencas/ORACLE-CLOUD.md`) antes de subir o site. Ao subir o site novo, apague a pasta
  `downloads` do repositório `lukeoptimizer-site`: o exe que ficou lá continua público até sair.

## Onde hospedar (escolha uma opção)

### A) GitHub Pages (grátis e recomendado)

Não vence, tem HTTPS automático e não mexe no e-mail.

1. No GitHub, clique em **New repository**, dê o nome `lukeoptimizer-site`, escolha **Public** e clique
   em **Create repository**. Só o site e o exe vão para ele; o código do app continua no repositório
   privado.
2. No repositório novo, clique em **Add file → Upload files**. Arraste para a página **o conteúdo** de
   `release\site\` (as pastas `assets`, `en` e `downloads`, mais os arquivos) e clique em
   **Commit changes**. Pelo navegador, cada arquivo pode ter até 25 MB; o exe tem uns 17 MB.
3. Vá em **Settings → Pages**. Em **Source**, escolha **Deploy from a branch**, depois a branch `main`
   e a pasta `/ (root)`, e clique em **Save**.
4. Na mesma tela, em **Custom domain**, digite `lukeoptimizer.online` e clique em **Save**.
5. Na Spaceship, abra **Domain Manager → lukeoptimizer.online → DNS** (registros avançados) e adicione:
   - 4 registros **A** com host `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153` e
     `185.199.111.153`;
   - 1 registro **CNAME** com host `www` e valor `morphinelover.github.io` (o seu usuário do GitHub
     seguido de `.github.io`).

   Não apague os registros MX e TXT da Spacemail.
6. Espere o GitHub conferir o DNS (de alguns minutos a algumas horas) e marque **Enforce HTTPS**.

Limites do GitHub Pages: 100 GB de tráfego por mês (uns 5 mil downloads de 17 MB) e 1 GB de site.

### B) Cloudflare Pages (grátis e sem limite de tráfego)

Exige passar os nameservers do domínio para a Cloudflare.

1. Crie uma conta grátis na Cloudflare e adicione o site `lukeoptimizer.online` (plano Free).
2. Confira se a lista de registros importada tem os da Spacemail (MX, TXT e qualquer `_domainkey`). Se
   faltar algum, copie da Spaceship.
3. Na Spaceship, troque os nameservers pelos dois que a Cloudflare mostrar.
4. Na Cloudflare, abra **Workers & Pages → Create → Pages → Upload assets**, crie o projeto e arraste a
   pasta `release\site\` ou o zip.
5. Em **Custom domains**, adicione `lukeoptimizer.online` e `www.lukeoptimizer.online`.

Cada arquivo pode ter até 25 MB. Nessa opção valem os cabeçalhos do arquivo `_headers`.

### C) Hospedagem com cPanel (paga)

Funciona como antes, mas tem mensalidade. Se ela não for paga, o site sai do ar.

1. Contrate a hospedagem (por exemplo, **Get Hosting** na própria Spaceship) e ligue o domínio a ela.
2. No **Gerenciador de Arquivos**, abra a raiz do site (`public_html`).
3. Clique em **Upload** e envie o `LukeOptimizer-<versão>-site.zip`. Depois selecione o arquivo, clique
   em **Extract** e confirme sobrescrever.
4. Apague o zip depois de extrair.

O `.htaccess` fica oculto no Gerenciador de Arquivos; para vê-lo, use **Settings → Show Hidden Files**.

## A cada versão nova

1. Em `assets/releases.json`, acrescente no topo uma entrada com:
   - `versao`;
   - `notas` (o texto do `NOVIDADES-<versão>.txt`) e, se quiser, `notas_en`;
   - `publicada_em` (data em segundos desde 1970; some 86400 por dia à data da versão anterior);
   - `url` (`https://lukeoptimizer.online/downloads/LukeOptimizer-<versão>.exe`).

   Tire o `url` da versão anterior: só a versão atual tem botão de baixar na página Novidades. O
   `COMPILAR-RELEASE.cmd` avisa se você esquecer.
2. Rode o `COMPILAR-RELEASE.cmd`. Ele monta `release\site\` e o zip.
3. Suba de novo. No GitHub, faça o upload do conteúdo da pasta (substitui os arquivos). Na Cloudflare,
   crie um deploy novo. No cPanel, envie o zip e extraia.
4. Abra `https://lukeoptimizer.online/atualizacao.json` no navegador: tem que aparecer a versão nova.

Não edite o `atualizacao.json` à mão: ele é assinado, e o app recusa um aviso alterado. O site usa o
aviso para mostrar a versão, o link e o SHA256 do exe. Sem ele, o site mostra os dados fixos da 11.0.1.

## Doação por Pix (seção Apoiar)

A seção **Apoiar** (`#apoiar`, nas duas páginas iniciais) deixa a pessoa escolher de R$ 2 a R$ 50,
numa barra ou nos botões rápidos (R$ 2, 5, 10, 20 e 50). Ela preenche nome e CPF e recebe o QR code
e o "Pix copia e cola" da MisticPay. A tela confirma sozinha quando o pagamento cai. É voluntário e
não libera nada no app.

Quem gera o Pix é o servidor de doação (`servidor-doacao/`, na Cloudflare), que guarda a chave da
MisticPay; o site nunca vê essa chave. A consulta do pagamento usa o token que o servidor devolve ao
criar o Pix e é feita uma de cada vez: a resposta de um Pix antigo nunca muda a tela de um Pix novo
(10.0). O endereço do servidor fica em `data-doacao-api="..."` na
seção `#apoiar` das duas páginas. Vazio, a seção, os links "Apoiar" e o aviso antes
do download ficam escondidos. Como colocar o servidor no ar: `servidor-doacao/LEIA-ME.md`.

Com a doação ligada, o primeiro clique em um botão de baixar abre o aviso "Gostaria de ajudar o nosso
projeto?" (`#donate-dialog`). **Baixar e ajudar** baixa o app e leva à doação; **Só baixar** só
baixa. Fechar o aviso não baixa. O aviso aparece uma vez por navegador (chave `luke-aviso-doacao` no
armazenamento local); depois disso, os botões baixam direto.

## Telas do app

`assets/app11/` tem as telas da 11.0.1 com dados de demonstração, em WebP de 1432×873: `inicio`
(Início, tema escuro), `total` (Otimização total antes de ler o PC), `monitor` (monitoramento aberto)
e `claro` (Início no tema claro). Elas foram geradas a partir do código do app com o Mono, no Linux
(não são capturas do Windows), com uma máquina de demonstração (Ryzen 7 7800X3D, Radeon RX 7800 XT,
32 GB), e o rodapé da seção diz isso. A página em inglês usa as mesmas telas, em português, e também diz
isso. Para refazer: um `MainForm` parcial de demonstração compilado com `-define:TESTS` e rodado no
`xvfb-run`, recortado na janela do app.

Organização da página (reformulada em 19/12/2026, para levar à compra): topo com a frase do produto,
"Comprar por R$ 39,90/mês" e "Tirar dúvidas no WhatsApp", três garantias curtas (chave liberada com o
Pix, sem fidelidade nem cobrança automática, Windows 10 e 11 de 64 bits) e as telas com abas; Recursos
(seis cartões, cada um com três itens que existem no app); Como funciona (três passos); Segurança (a
tabela "Por que não um .bat da internet?", que compara o app com tweaks avulsos em sete pontos, e o
cartão "O que o app nunca faz"); Preço (o cartão do plano, os três passos da compra, a renovação e o
cartão do WhatsApp); Apoiar (escondido sem o servidor de doação); Dúvidas (dez perguntas, com o cartão
do WhatsApp ao lado); fecho com os dois botões; rodapé com o número do vendedor. Saíram a faixa dos
quatro compromissos, o bloco do SmartScreen (continua nas Dúvidas) e a barra de progresso do cabeçalho.
Todo texto novo precisa ser verdade no app de hoje: nada de número de FPS, ping ou ganho, nem
depoimento ou garantia que não existam. As duas línguas têm a mesma estrutura: mudou uma, mude a outra.

## Contato pelo WhatsApp

O vendedor atende pelo WhatsApp **(51) 99277-6381**. Todo link usa `https://wa.me/5551992776381?text=...`
com uma mensagem pronta, abre em outra aba (`target="_blank" rel="noopener"`) e não passa por nenhum
serviço de terceiros:

- "Olá! Tenho uma dúvida sobre o LukeOptimizer." (topo, cartão das Dúvidas, fecho, rodapé, botão
  flutuante e a pergunta "Como falo com o vendedor?");
- "Olá! Quero comprar o LukeOptimizer e tenho uma dúvida." (cartão ao lado do preço e barra do celular);
- "Olá! Quero renovar minha licença do LukeOptimizer." (texto da renovação).

Na página em inglês as mensagens são em inglês e o número aparece como +55 51 99277-6381. O número fica
dentro de `<span class="tel">`, que não quebra a linha no meio. Se o número mudar, troque `5551992776381`
nos links, o número mostrado (nas quatro páginas, na `404.html` e na loja,
`servidor-licencas/luke_licencas/loja2.html`) e o `telephone` do JSON-LD.

O botão flutuante (`.whats-float`, só no computador) é redondo e mostra o nome ao passar o mouse; com a
margem larga (a partir de 1700 px), o nome fica sempre à vista. No celular, a barra de compra
(`#buy-bar`) traz o preço, o WhatsApp e "Comprar". O `app.js` mostra os dois só quando nenhum botão
equivalente está na tela: o botão flutuante some enquanto algum elemento com `data-whats-spot` aparece,
e a barra, enquanto algum com `data-buy-spot` aparece (com a barra ligada, o "Comprar" do cabeçalho
some no celular). Sem
`IntersectionObserver`, a barra continua escondida e o botão flutuante fica sempre à vista.

Os ícones do WhatsApp e do Pix em `assets/icons.svg` vêm do pacote Simple Icons (licença CC0, domínio
público); os outros são traços simples desenhados para o site. O arquivo só guarda ícones que alguma
página usa (em 19/12/2026 saíram oito que nenhuma usava). As cores do WhatsApp são `--whats`
(#25d366) com o texto escuro `--whats-ink` (#0b1a10), uns 9:1 de contraste.

`assets/og.jpg` (páginas em português) e `assets/og-en.jpg` (em inglês) são as imagens que aparecem
quando o link é compartilhado (WhatsApp, Discord): 1200×630, em JPEG de uns 85 KB, com o logo, o título
do topo, três frases que o app cumpre (mostra o que vai mudar antes, confere cada ajuste, desfaz pelo
Histórico) e a tela Início (`assets/app11/inicio.webp`) à direita. Não têm preço, para não ficarem
velhas quando o preço mudar (o preço vai na descrição do link). As páginas dizem o tamanho e o texto
alternativo (`og:image:width`, `og:image:height`, `og:image:alt`) e chamam a imagem com `?v=`: trocou a
imagem, troque o `?v=` dela nas quatro páginas. Para refazer: a mesma composição (fundo #0d0e10, título
em Manrope 800, os três itens com o check verde) desenhada no Chromium a 2× e reduzida para 1200×630.

`404.html` aparece em qualquer endereço que não existe: o GitHub Pages e o Cloudflare Pages usam o
arquivo sozinhos, e no cPanel vale a linha `ErrorDocument 404 /404.html` do `.htaccess`. Como ela pode
abrir em qualquer pasta (`/qualquer/coisa`), todos os caminhos dela começam com `/`. Tem `noindex`, os
botões Início, Comprar ou renovar e WhatsApp, e uma linha em inglês.

O logo das páginas (cabeçalho, rodapé, tabela e fecho) é o `assets/luke-symbol-128.png` (8 KB); o
`luke-symbol.png` (512 px, 81 KB) ficou só para o ícone de atalho do iPhone (`apple-touch-icon`). Na
página de novidades, a lista ocupa a tela enquanto as notas carregam (`.news-list[aria-busy="true"]`),
para o rodapé não subir e descer; sem JavaScript, a lista some e fica só o aviso do `<noscript>`.
Lighthouse em 19/12/2026 (Chromium, servidor local sem compressão): desempenho 99 a 100,
acessibilidade 100 e SEO 100 nas quatro páginas, no celular e no computador. As boas práticas ficam em
96 só no servidor local, pelo `atualizacao.json`, que lá não existe; a 404 tem SEO 66 de propósito
(`noindex`).

Ao trocar CSS ou JS, mude também o `?v=` deles nas quatro páginas (`index.html`, `novidades.html` e as
duas de `en/`) e na `404.html`, para o navegador baixar o arquivo novo.

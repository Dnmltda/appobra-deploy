# APP OBRA — Retomada do projeto (Claude Code → Cowork)

> Versão atualizada pelo **Claude Code em 18/10/2026 e 19/10/2026 (seção 0)**, seguindo o protocolo de transição. A versão anterior
> (Cowork → Code) continua valendo no que não foi alterado aqui — as seções 4 a 7 dela foram mantidas
> resumidas no fim. Leia o TL;DR e a seção 2 antes de mexer em produção.

## TL;DR

- Repositório: **`Dnmltda/appobra-deploy`**, branch `main`. **Em produção (Fly v17)**: tudo até o PR #7 (Etapas 1 a 4,
  login, convite, limite de troca de senha). As telas também estão na **Hostinger**
  (`midnightblue-chamois-688707.hostingersite.com`), que é o endereço que o Diego usa; o Fly
  (`appobra-backend.fly.dev`) mostra o mesmo app.
- **A cada deploy com mudança de tela, reenviar `pb_public/` para a Hostinger** (ver seção 00).
- O código das telas fica em **`frontend/`** (GitHub), não no Hostinger Horizons.
- Próximo: PR "uso de material / Materiais por Obra / aceite na retirada" (seção 00) e depois estoque por obra.

## 00. Atualização 19/10/2026, noite (Claude Code)

**Feito em produção (com pedido do Diego)**
- Telas novas enviadas para a Hostinger (`pb_public/` da `main`, pela API da Hostinger; cópia das antigas guardada).
- Acesso `dn-moraes@hotmail.com` apagado para o Diego recriar do zero: estava **arquivado pela limpeza inicial**
  (por isso não aparecia em Gestão de Acessos) e havia 14 cadastros de funcionário com o mesmo e-mail. Mantido
  arquivado 1 cadastro com retirada de teste no histórico. Backup antes: `/data/backups/` no volume.

**PR desta etapa (não publicado até o Diego pedir)**
- **Saldo por Funcionário → "Registrar uso"**: a pessoa diz material, quantidade, obra e local (ex.: "3º andar");
  sai do saldo dela, **não volta ao estoque** e vira gasto da obra. Servidor: `pb_hooks/uso-material.pb.js`
  (confere o que está em posse, calcula o valor; funcionário só no próprio saldo; só a gestão lança
  retirada/devolução ou altera lançamentos).
- **Materiais por Obra** (`/materiais-por-obra`): por obra, material usado e valor gasto (Consumo de Obra +
  usos registrados).
- **Pedido de material com aceite na retirada**: estoque confirma que recebeu → separa → "Pronto para retirada"
  → **quem pediu aceita** (só aí baixa o estoque; se tem cadastro de funcionário, vai para o saldo dele) ou
  **recusa com o motivo** (volta para separação). Avisos no sininho em cada passo.
- **ID automático (01, 02...)**: o campo ID saiu do cadastro de funcionário e de acesso (aparece só para ler,
  na edição). O servidor dá o primeiro número livre da empresa; quem já foi da empresa continua dono do seu.
  **Quem volta** (mesmo e-mail ou CPF de um cadastro arquivado/inativo) **recupera o número antigo**; o acesso
  antigo solta o número (`ARQ-<id>`). Só fica livre o número de quem for **apagado de vez**, e isso só quando o
  Diego disser que a pessoa não volta mais (`pb_hooks/id-lib.js`).
- Testes: servidor 224/0 (`audit_tests.py`), navegador `fluxo-material.mjs` 15/0, `funcionario-acesso.mjs` 20/0.

- **Estoque geral + estoque por obra**: a compra entra no estoque geral (`materiais.quantity_in_stock`, como antes)
  e a tela **Estoque por Obra** (`/estoque-obras`) transfere para cada obra, registra consumo e devolve ao geral.
  Saldo de cada obra na coleção `estoque_obra` (só o servidor grava, `pb_hooks/estoque-obra.pb.js` +
  `estoque-lib.js`). Tipos novos: "Transferência para Obra" e "Devolução da Obra"; qualquer movimentação com
  `estoque_obra_id` mexe no estoque daquela obra. No pedido de material, quem separa escolhe "Separar de qual
  estoque" (vem marcado o da obra quando ela tem tudo). Alerta de estoque mínimo continua só no geral.
  Testes: servidor 236/0, `estoque-obra.mjs` 12/0.

- **Cor do material por lista** (`frontend/src/lib/coresMaterial.js`, campo `materiais.cor`): fio nas cores da
  norma, tubo pelas linhas, tinta pelas cores comuns, lista geral no resto. A cor vai no fim do nome ("Fio 2,5 mm
  Azul claro") e do código. Categoria virou lista; código / SKU é opcional (o sistema gera). Diego quer o máximo
  de "escolher" e o mínimo de "digitar".

- **Código do material sempre automático** (`pb_hooks/materiais-cor.pb.js`): o servidor dá prefixo da categoria +
  sequência na empresa (ELE-001, ELE-002...); cada cor é um material com código próprio; editar não muda o código.
- **Marca por lista** (`frontend/src/lib/marcasMaterial.js`): a lista muda pelo nome/categoria do material (tintas,
  fios, cimento...); "Outra marca" deixa digitar.
- **Página da obra** (`/obras/:id`, e **Minha Obra** `/minha-obra` para o funcionário): fotos da obra (`obras.fotos`)
  e **mural da equipe** (coleção `obra_mensagens`, `pb_hooks/obra-mural.pb.js`): assunto e andar por lista, recado,
  até 4 fotos. Só quem está na obra (funcionário com `obraId`) e a gestão leem e escrevem; novo recado avisa a
  equipe no sininho. Na obra e em "Ver Equipe": **Tirar da obra** e **Colocar na obra**.
- **Painel inicial novo** (`DashboardPage.jsx` + `components/dashboard/`): só dados reais da empresa (nada de
  exemplo). Gestão: números do dia, "Precisa da sua atenção", obras, gasto por obra, movimentações dos últimos
  30 dias, pedidos por status. Funcionário de obra: minha obra, botões grandes, meus pedidos, material comigo.
  Empresa vazia mostra "Vamos começar". Cada bloco só aparece se o cargo pode abrir aquela tela.
- Câmera que lê código de barras do material: ideia para o futuro (não feito).
- **Quem vê o estoque** (`pb_hooks/acesso-estoque.pb.js`, pedido do Diego 20/10): estoque geral, estoque das obras,
  movimentações e saldo de todos só para Administrador, Diretoria, Gerência, Engenheiro, Mestre de Obras, Almoxarife,
  Comprador e Financeiro (Financeiro só lê). Pedreiro, servente, encanador, eletricista, faxina e funcionário veem só o
  próprio material (menu **Meu Material**), pedem material e registram uso; não cadastram nem alteram material e
  recebem a lista de materiais sem quantidade e mínimo.
- **Material pronto no cadastro**: busca no topo de "Adicionar Material" (catálogo padrão + materiais da empresa),
  igual no computador e no celular.

**Feito em produção depois (com o sim do Diego, 19/10 22:58 UTC)**
- dn-moraes passou para **02** (acesso e funcionário). Apagados de vez os testes 08/09 e o acesso de teste 08; o
  cadastro antigo arquivado do dn-moraes ficou com `ARQ-w0o3c940sf1are9` (guarda histórico de teste) e soltou o 07.
  Backup: `/data/backups/antes-id02-20261019-225828.db`.
- 19/10 23:38 UTC: **app zerado** a pedido do Diego. Ficaram só o login dele (01), as empresas e os cargos.
  Backup: `/data/backups/antes-zerar-20261019-233829.db` e `storage-antes-zerar.tgz`.

**Publicado em 20/10/2026 (Claude Code, pedido do Diego)**
- PR #8 no `main` (merge a2ef34c). Snapshot antes: `vs_yxxDyQ9jVajSKV5zkj9j` (volume vol_re1q22xm5ye2j0o4).
- Fly: release **v20** (imagem `registry.fly.io/appobra-backend:pr8-a2ef34c`, montada no Claude Code com o
  mesmo Dockerfile; o builder remoto do Fly não passa pelo proxy da nuvem). Boot sem `Erro` nem
  `failed to execute`; `/api/health` ok. Voltar atrás: `fly releases` → v19.
- Hostinger (`midnightblue-chamois-688707.hostingersite.com`): enviados `assets/index-BDqvJKn8.js`,
  `assets/index.es-ippwZO-t.js` e por último `index.html`. Login abre sem erro no Fly e na Hostinger.
- Falta: os 9 testes do passo 9 de docs/PUBLICAR-COWORK.md com o Diego; a chave do Fly que o Diego colou
  no chat fica por enquanto (decisão do Diego); trocar na checagem de segurança antes de vender/passar o app.

**Pendências da auditoria fechadas em 20/10/2026 (Claude Code, no PR #8)**
- **Limite de tentativas de login** (`pb_hooks/login-limite.pb.js` + `login-limite-lib.js`): 5 senhas erradas
  seguidas na mesma conta travam por 15 minutos (vale para as abas E-mail, Usuário e ID); senha certa zera o
  contador; conta "Bloqueado" pelo administrador não é mexida. A tela mostra "Muitas tentativas… use Esqueci minha
  senha". Além disso o PocketBase já limita 20 logins a cada 5 minutos por IP (as abas ID e Usuário não passam
  por esse limite do PocketBase — por isso o limite por conta).
- **Estoque de EPI pelo servidor** (`pb_hooks/estoque-epi.pb.js` + `estoque-epi-lib.js`): entrega e reposição
  tiram do estoque e devolução aprovada para reutilizar devolve, numa transação, recusando sem saldo; a entrega
  não é devolvida duas vezes; EPI de outra empresa é recusado; só a gestão (incluindo RH) ajusta a quantidade
  direto. A tela de EPIs não grava mais o saldo (antes fazia a conta e gravava) e relê o EPI depois de cada
  operação.
- Testes: servidor `audit_tests.py` 254/0; navegador `login-limite.mjs` 2/2, `epi-estoque.mjs` 3/3.

**Auditoria de 24/10/2026 e correções (Claude Code)**
- Auditoria completa só leitura entregue ao Diego (`auditoria-appobra-2026-10-24.md`, fora do repositório): plano em
  4 blocos, aprovado item a item. Fly e Hostinger na mesma versão (PR #14/#15, publicado pelo Cowork).
- **Bloco 1, item C1 (aprovado):** conta Inativa ou Bloqueada não entra mais pelo servidor nas 3 formas de login
  (e-mail, usuário, ID) nem renova a sessão; ao inativar, bloquear ou arquivar, a chave da conta é trocada e as
  sessões abertas caem (`pb_hooks/login-situacao.pb.js` + `-lib.js`). O titular nunca é barrado. Testes:
  `audit_tests.py` grupo "situacao" (13 novos).
  Publicado na Hostinger (PR #16); Fly pendente (Cowork).
- **Bloco 1, item A3 (aprovado):** gravação por cargo no servidor (`pb_hooks/gravacao-cargo.pb.js` + `-lib.js`).
  Criar/alterar/apagar pela API em financeiro, compras, fornecedores, comercial, obras, equipamentos, EPIs (cadastro e
  reposição), frota, documentos, RH e perdas e ganhos só passa para quem tem a tela; admin e titular sempre. Tabelas do
  dia a dia da obra (pedido, empréstimo, entrega de EPI, saldo, ocorrências, mural, QR) ficam com as regras próprias.
  O catálogo `cargos` já era só do titular (regra da tabela). Testes: grupo "a3" (13 novos, matriz de 10 cargos).
- **Bloco 1, itens A2 e A4 (aprovado):** empresa travada nas gravações pela API (`pb_hooks/empresa-trava.pb.js` +
  `-lib.js`). Editar não troca o `company_id` (só o suporte; o titular ainda move usuários). Toda relação (material,
  funcionário, obra, equipamento...) precisa ser da mesma empresa do registro; na edição só as relações alteradas são
  conferidas (registros antigos seguem editáveis). Cadastros sem empresa (ex.: cargos) ficam de fora. Testes: grupo
  "empresa" (9 novos, nos dois sentidos).
- **Bloco 1, item A1 (aprovado):** senha, e-mail e convite da conta do titular só mudam por ele mesmo ou pelo suporte
  (`pb_hooks/titular.pb.js`). Antes outro administrador da empresa do titular podia gravar um convite na conta e
  "ativar" com senha nova. O "Esqueci minha senha" do servidor não é afetado. Testes: grupo "titular" (+3).
- **Bloco 1, item A5 (aprovado):** o que fica escondido não vaza por outro caminho (`pb_hooks/acesso-dados.pb.js` e
  `-lib.js`, agora com a lista de campos escondidos num lugar só): busca/ordenação por campo escondido é recusada
  (inclusive via relação, ex.: `funcionario_id.cpf`); inscrição de tempo real em tabela bloqueada (ou com filtro por
  campo escondido) é ignorada; registro de tabela bloqueada que vem junto (expand) chega só com o código.
  Testes: grupo "a5" (10, inclusive tempo real de verdade).
- **Bloco 1, item A6 (aprovado):** arquivos só com login (`pb_hooks/arquivos-protegidos.pb.js`): todo campo de
  arquivo passa a "protegido" (menos o logo das empresas) e o passe de arquivo vale 1 hora. O download de tabela
  bloqueada para o cargo também é recusado (`acesso-dados.pb.js`, onFileDownloadRequest). Nas telas, o passe entra
  sozinho em todo `pb.files.getURL` (`frontend/src/lib/pocketbaseClient.js`, renovado a cada 30 min e antes das telas
  abrirem, em AuthContext). Testes: grupo "a6" (7) e `navegador/arquivos.mjs` (fotos e documentos nas telas).
  Publicado na Hostinger (PR #20) antes do Fly (as telas novas funcionam com o servidor antigo; o contrário não).
- **Bloco 1, item A7 (aprovado):** login pela aba "ID" com ID repetido em várias empresas agora também trava após 5
  erros (contador do ID em memória do servidor, `login-limite-lib.js`; não trava o e-mail/usuário de ninguém); o
  servidor usa o endereço real do Fly (`Fly-Client-IP`, `pb_hooks/endereco-real.pb.js`) no limite de logins por
  endereço, em vez do `X-Real-IP` que o visitante podia inventar. Testes: grupo "a7" (5, no fim do arquivo).
- **Bloco 1, item A8 (aprovado):** a tela pública de convite (`/ativar-conta`) não recebe mais CPF nem telefone; o
  e-mail vem escondido (`jo***@...`) e aparece o nome da empresa (`pb_hooks/activate-invite.pb.js`, `App.jsx`). O
  convite é achado direto pelo token (antes percorria todos os usuários a cada abertura). Testes: grupo "a8" (3).
  **Com isso o Bloco 1 está completo** (C1, A1–A8).
- **Bloco 2 / regra nova do Diego (25/10/2026):** durante o uso **nada se apaga** (nem o Administrador): os
  registros são a auditoria e ficam fixos; tentativa de adulterar avisa o titular e o responsável da empresa. Só o
  **fechamento da empresa** apaga tudo, depois do backup completo (`docs/ideias-futuras.md`). Substitui o M2.
  Os demais itens do Bloco 2 (M1, M3, M7, M6) seguem no plano.
- **Regra "nada se apaga", parte 1 (aprovada pelo Diego):** `pb_hooks/nada-se-apaga.pb.js` + `-lib.js`. Apagar pela
  API é recusado em todas as tabelas (nem o Administrador); os "Excluir" das telas seguem arquivando (lista em
  `seguranca-etapa1.pb.js`, agora também notificações, mural e anexos). Exceção: itens de pedido/compra ainda não
  aprovados (rascunho). Material no saldo de algum funcionário não pode ser alterado nem arquivado. Edição de
  cadastro grava `historico_alteracoes` (quem, quando, campo, antes, depois). Toda tentativa barrada (apagar, gravar
  sem permissão, trocar empresa, usar item de outra empresa, mexer em material no saldo) grava
  `tentativas_bloqueadas` — base para a parte 2 (sino + "Movimentações do dia/semana"). Textos das telas: "excluir"
  virou "arquivar"/"inativar" com o aviso de que nada é apagado. Testes: grupo "nada" (13).
- **Regra "nada se apaga", parte 2 – avisos (aprovada pelo Diego):** `pb_hooks/avisos.pb.js` + `avisos-lib.js`.
  Toda tentativa barrada vira sino (tipo `seguranca`) na hora para o titular (`dono_sistema`) e o responsável da
  empresa (= primeiro Administrador ativo cadastrado). Pedido de apagar de quem nem tem permissão (o PocketBase
  recusaria antes do hook, sem rastro) é pego por um `routerUse` em `nada-se-apaga.pb.js`, registrado e recusado.
  Cadastro novo entra no `historico_alteracoes` com campo "(novo cadastro)" (gravado com `$app`: depois do
  `e.next()` a transação já terminou). Rota `GET /api/custom/minhas-movimentacoes?de=&ate=` (até 31 dias; padrão
  hoje no horário de Brasília) devolve O que eu movimentei / cadastrei / mandaram para mim / tentativas (servente:
  só as próprias; admin: da empresa; titular: todas). Tela `/minhas-movimentacoes` "Movimentações do dia" (abas
  Hoje/Semana, PDF "Movimentações da semana"), liberada para todos (`PARA_TODOS` em `permissoes.js`). Rotinas:
  `resumo-do-dia` seg–sáb 21h UTC (18h Brasília) avisa no sino quem teve atividade (tipo `resumo`);
  `resumo-da-semana` sexta 21h30 UTC manda **um** e-mail por empresa com atividade ao responsável + titulares (resumo
  e link para baixar o PDF na tela; o servidor não gera PDF, então não vai anexo). Rotinas rodam em segundo plano
  (o teste espera). Testes: grupo "avisos" (8).
- **Bloco 2 (aprovado pelo Diego em 25/10/2026):**
  - **M1** `autoria.pb.js` + `-lib.js`: em todo pedido pela API, `criado_por`/`created_by`/`autor_id`/`registrado_por`
    recebem quem está logado ao criar e não mudam ao editar; `atualizado_por`/`updated_by` = quem editou;
    `retirada_registrada_por` = quem está logado se o pedido mexer nele; nos logs (`audit_logs`, `auditoria`,
    `epis_historico`, `equipamentos_historico`, `qrcode_leituras`, `relatorios_exportados`) o usuário é sempre quem
    está logado. Campos que apontam para outra pessoa de propósito (solicitante, responsável, aprovador escolhido,
    destinatário do aviso) não mudam.
  - **M3** `compra-recebida.pb.js`: compra passa a "Recebido" (entrada no estoque) só com cargo que cria
    movimentação (Administrador, Diretoria, Gerência, Engenheiro, Mestre de Obras, Almoxarife, Comprador); os demais
    (ex.: Financeiro) recebem 403 e a tentativa vai para o sino. A conferência é um `routerUse` (antes do registro):
    a edição de compra roda numa transação (`estoque-servidor.pb.js`) desfeita com a recusa, e a tentativa gravada
    dentro dela sumia (vale para qualquer recusa em compras/movimentações: registre a tentativa antes da transação).
    Na tela, o botão "Recebimento" só aparece para esses cargos (`podeReceberCompra` em `permissoes.js`).
  - **M7** `codigos-unicos.pb.js` + `-lib.js`: regra no servidor (não índice, para não travar o deploy se houver
    repetidos antigos) para patrimônio e código interno do equipamento, número do pedido e da compra, código do EPI e
    CPF/CNPJ de cliente, por empresa, sem diferença de maiúsculas/espaços, ignorando arquivados; na edição só confere
    se o código mudou. Código do material já é gerado pelo servidor; código de barras já era conferido.
  - **M6** `meus-dados.pb.js`: na própria conta (não admin) CPF, RG, obra vinculada, departamento, centro de custo,
    nome completo, datas de admissão/demissão, observações e arquivamento → 403 + tentativa. Telefone, login e foto
    seguem livres.
  - Testes: grupo "bloco2" (16). O helper de equipamento dos testes passou a gerar código interno único.
- **Bloco 3 (aprovado pelo Diego em 25/10/2026; ele decidiu INCLUIR a Diretoria):**
  - **D1** cargo "Diretoria" na lista (`CARGOS` em `permissoes.js` e `users.cargo` via `log-security-event.pb.js`,
    que só soma valores). Lê `audit_logs`/`auditoria` da própria empresa (regra em `seguranca-etapa1.pb.js`, S7 —
    um onBootstrap separado foi sobrescrito pela ordem de subida). Sem a tela de Solicitações (saiu de
    `podeGerirSolicitacoes`).
  - **D2** menu (`Sidebar.jsx`) na ordem dos grupos, cada grupo uma vez, terminando em Relatórios → Auditoria →
    Configurações (grupo "Empresa").
  - **D3/D7** Configurações contam com filtro da empresa; falha de carga mostra aviso (`falhaAoCarregar` em
    `lib/erros.js`) no Financeiro, Contas a Pagar, Frota, Perdas e Ganhos, QR Code e Configurações.
  - **D4** cada tela desliga só a própria escuta em tempo real (função devolvida pelo `subscribe`), não mais
    `unsubscribe('*')`.
  - **D5** o login grava só `last_login` (tentativas/bloqueio são do servidor).
  - **D6** `mensagemErro` (`lib/erros.js`) traduz as mensagens fixas do PocketBase e nunca mostra texto em inglês;
    usada em Fornecedores, Editar/Criar usuário, Recuperar senha, Equipamentos, Clientes, Relatórios, Contas a receber
    e Ativar conta.
  - **D8** buscas tiram a "\" do texto (no filtro do PocketBase, `\"` vira aspas escapadas e quebrava a busca).
  - **D9** `convite-seguro.pb.js`: ao criar acesso com convite, o servidor troca código (40 caracteres,
    `$security.randomString`) e validade (7 dias) e põe senha descartável aleatória; na edição, código novo também
    vem do servidor. No navegador, as senhas temporárias usam `crypto.getRandomValues`.
  - Testes: grupo "bloco3" no servidor (8) e `navegador/bloco3.mjs` (8).
- **Bloco 4 (aprovado pelo Diego em 26/10/2026; item 8 "juntar tabelas" ficou para depois, com o backup real):**
  - **Login por telefone:** rota `POST /api/custom/login-telefone` (`login-e-senha.pb.js`), compara só os números
    (com ou sem +55); mesmo telefone e senha em mais de um acesso → pede ID/e-mail/usuário. Aba "Telefone" no
    `LoginForm.jsx` (`loginWithTelefone` no AuthContext, método `telefone` no `useLogin`).
  - **Versão nova:** `vigiarVersaoNova` (`lib/instalarApp.js`) confere a cada 10 min e ao voltar para o app se o
    `/index.html` publicado aponta para outro `/assets/index-*.js`; aviso com botão "Atualizar" (`AvisoVersaoNova`
    no `App.jsx`). Só no build de produção.
  - **404:** rota `*` mostra `PaginaNaoEncontrada` (antes abria o painel).
  - **Convidado por:** detalhe do acesso mostra `created_by` (gravado pelo servidor desde o M1).
  - **Escondido até ficar pronto** (lista em `docs/ideias-futuras.md`): telas Escalas, Licenciamento e
    Quilometragem (rotas tiradas), botões Nova Equipe, Novo Registro/Nova Manutenção da Frota, Exportar da
    Auditoria e a aba Backup simulada das Configurações.
  - **Contas a Pagar:** `financeiro/ContasPagar.jsx` com Nova conta, Editar (em aberto) e Dar baixa;
    `contas-pagar.pb.js` recusa alterar conta Paga (tentativa registrada).
  - **Cliente vê só as obras dele:** `obras-cliente.pb.js` cria `obras.clientes_acesso` (relação com users) e
    acrescenta à leitura de obras `(@request.auth.cargo != "Cliente" || clientes_acesso.id ?= @request.auth.id)`
    (com `.id`; sem ele o `?=` não casa). Na obra, o administrador marca "Clientes que acompanham esta obra".
    Atenção: cliente que já existia só volta a ver obras depois de ser marcado nelas.
  - Testes: grupo "bloco4" no servidor (12) e `navegador/bloco4.mjs` (12).
- **Estrutura da obra: andares, unidades e serviços (aprovado pelo Diego em 31/10/2026; 100% aditivo):**
  - Servidor: `estrutura-obra.pb.js` + `estrutura-obra-lib.js`. `obras.tipo_estrutura` ("Sem estrutura"/vazio,
    "Prédio", "Casa"); coleções `obras_andares`, `obras_unidades` (andar_id vazio na Casa), `obras_unidade_servicos`
    (servico_nome guardado na hora; status Não iniciado/Em andamento/Concluído; alterado_por/alterado_em pelo
    servidor) e `servicos_padrao` (catálogo por empresa, criado com 6 serviços padrão no boot e em empresa nova).
    Rotas `POST /api/custom/estrutura/gerar` (Prédio: N andares; Casa: quartos + cômodos) e `.../dividir`
    (andar inteiro ou N aptos "Apto 301…" + áreas comuns; "Andar inteiro" anterior vira inativo). Unidade nova
    recebe os serviços ativos do catálogo. Mudança de status → `historico_alteracoes`. % (concluídos ÷ serviços
    ativos; andar = média das unidades; obra = média dos andares ou das unidades na Casa) gravada em
    `obras.progress_percentage` só nas obras com estrutura. Tipo não muda depois de montado. Nada se apaga.
  - Quem monta/muda status: Administrador, Gerência, Engenheiro, Mestre de Obras (`podeEditarEstrutura`);
    Almoxarife, Funcionário e Diretoria só veem; Cliente só nas obras em que está (`obra_id.clientes_acesso.id`).
    O campo `clientes_acesso` é criado aqui também, porque a ordem de subida dos hooks não é garantida.
  - Opcional: `solicitacoes.unidade_id` e `saldo_funcionario.unidade_id` (Registrar uso); o servidor confere que a
    unidade é da obra. Componente `SeletorUnidade.jsx` só aparece se a obra tem estrutura.
  - Telas: `ObraAndamentoPage.jsx` em `/obras/:id/andamento` (andares → unidades → checklist; toque muda status;
    materiais ligados à unidade); cadastro de obra com "Tipo de estrutura"; botão "Andamento" e % nos cartões;
    atalho em Minha Obra; Configurações → "Serviços da obra" (`CatalogoServicos.jsx`, só Administrador).
    Textos em `lib/traducoesEstrutura.js` (pt/en/es), mesclados em `translations.js`.
  - Testes: grupo "estrutura" no servidor (27) e `navegador/estrutura-obra.mjs` (17).
- **Convite que não chega (01/11/2026):** um convite falhou no envio (IP bloqueado no Brevo, já corrigido pelo
  Diego) e o administrador só via "convite enviado"; a Gestão de Acessos não tinha como reenviar.
  - `email-lib.js`: `enviarConvite(app, user)` (única função que manda o "Criar minha senha"; devolve o motivo
    da falha) e `avisarFalhaConvite` (sino tipo `acesso` para quem convidou, com link para o acesso).
  - `send-welcome-email.pb.js`: convite usa `enviarConvite`; se falhar, avisa no sino de quem criou (`created_by`).
  - `convite-seguro.pb.js`: rota `POST /api/custom/reenviar-convite {user_id}` (Administrador, RH, Mestre de Obras
    da empresa e o titular; só acesso "Inativo" que nunca entrou; código novo de 7 dias; limite de 2 por 7 dias
    via `senha-limite-lib.js`, com a data de liberação na mensagem; erro do servidor de e-mail vai para a tela).
    Troca do código pela API (update) agora também manda o e-mail (antes só trocava o código).
  - Tela: botão "Reenviar convite" no detalhe do acesso (`UsuarioDetalhesPage.jsx`) para convite pendente.
  - Cuidado: campo de data vazio vem como objeto no JSVM — conferir com `String(u.get("last_login") || "")`.
  - Testes: grupo "convite" no servidor (7; o servidor de teste não tem e-mail, então cobre a falha) e
    `navegador/reenviar-convite.mjs` (8, com a caixa de e-mail de teste: um e-mail só, link novo, antigo inválido).
- **Funcionário confirma o material antes do saldo (pedido do Diego, 02/11/2026):** `aceite-retirada.pb.js`.
  "Retirada por Funcionário" na tela Estoque continua baixando o estoque na hora; para funcionário com acesso ativo
  ao app, a movimentação nasce `aceite_status = "Aguardando"` e o saldo só é criado pelo servidor quando ELE
  responde (`POST /api/custom/retirada/responder`: aceitar | diferenca (quantidade_recebida < enviada + motivo) |
  recusar (motivo); aceitar e diferença exigem foto → `foto_aceite`, protegida). Lista dele:
  `GET /api/custom/retirada/pendentes` (o funcionário não lê movimentações). Diferença/recusa → sino de quem enviou
  e do responsável; nada volta sozinho ao estoque. Campos do aceite não mudam pela API (request hook) e estão nos
  "livres" do `estoque-servidor.pb.js` (movimentação já lançada) para o servidor gravar a resposta. Saldo de
  Retirada ligado a envio com aceite não pode ser criado pela API ("Atualize a página"). Funcionário sem login:
  segue como antes (saldo na hora, criado pela tela). Telas: `AceiteRetirada.jsx` no Painel e em Meu Material;
  card "Envios para funcionários: confirmação" na tela Estoque. Sino do funcionário ao receber o envio.
  - Testes: grupo "aceite" no servidor (19) e `navegador/aceite-retirada.mjs` (10).
- **Entrada direto no estoque de uma obra (pedido do Diego, 02/11/2026):** "Registrar Entrada" da tela Estoque
  ganhou "Estoque da obra (opcional)". Com obra, a movimentação de Entrada vai com `estoque_obra_id`/`obra_id` e o
  servidor (`estoque-lib.js`, regra que já existia) soma só no `estoque_obra` daquela obra, sem tocar no geral;
  vazio = estoque geral, como antes. Só tela (`EstoqueAlmoxarifadoPage.jsx`). "Estoque por Obra" já estava no menu
  (Suprimentos). Testes: grupo "entrada-obra" no servidor (3) e `navegador/entrada-obra.mjs` (6).
- **Saldo do funcionário sem atalho (Diego, 03/11/2026):** `uso-material.pb.js` — UPDATE de `saldo_funcionario`
  recusado para todos pela API (tentativa registrada); DELETE já era barrado pela regra geral de nada-se-apaga e
  ficou sem exceção de cargo. Retirada/Devolução criada pela API só via `uso-material-lib.conferirLancamentoDireto`:
  amarrada a uma movimentação do mesmo tipo/funcionário/material/quantidade, sem saldo já gerado, e só para
  funcionário SEM acesso ao app. Utilização segue igual. Correção excepcional de saldo: direto no banco (suporte).
  Preparos de teste que criavam saldo direto usam a conta de suporte. Testes: grupo "saldo" (15).
- **Devolução em duas etapas (Diego, 03/11/2026):** `devolucao-funcionario.pb.js`. Funcionário informa
  (`POST /api/custom/devolucao/informar`: movimentação "Devolução de Funcionário" Pendente + `aceite_status`
  Aguardando + `quantidade_informada`; volta por padrão para o `estoque_obra_id` da última retirada dele); a gestão
  confirma (`POST /api/custom/devolucao/confirmar`: confirmar | diferenca | recusar; pode trocar o destino). Só na
  confirmação: `quantidade` = recebido, status Aprovado (o estoque aplica) e o servidor cria o `saldo_funcionario`
  Devolução. Recusa → Cancelado, nada muda. `GET /api/custom/devolucao/minhas`. Devolução direta pela tela para
  quem tem acesso é recusada antes de mexer no estoque. Telas: botão de devolução também para o próprio
  funcionário (Meu Material), `ConfirmarDevolucoes.jsx` na tela Estoque, aviso "Devoluções aguardando o
  almoxarifado" em `AceiteRetirada.jsx`. Testes: grupo "devolucao" (14) e `navegador/devolucao-funcionario.mjs` (8).
- **Usos na obra com a unidade real (03/11/2026):** histórico do funcionário (`SaldoFuncionarioPage.jsx`) e
  Materiais por Obra expandem `unidade_id.andar_id` e mostram "1º andar · Apto 101"; sem unidade, o texto digitado.
  Nada muda na % de progresso. Teste: `navegador/uso-unidade.mjs` (6).
- **Painel do Administrador (03/11/2026):** `GestaoPainel.jsx` em seções (Resumo, Hoje na empresa, Material e
  estoque, Pedidos de material); "Gasto de material por obra" ganhou o detalhe por obra (top 5 materiais, escolha
  por botão ou tocando na barra) com "Ver tudo em Materiais por Obra" e o aviso "Cadastre o preço dos materiais"
  quando a obra não tem valor. Valores continuam vindo do servidor (quem não está em VALORES não recebe o custo).
  Teste: `navegador/painel-gasto.mjs` (8, inclui RH sem nenhum R$).
- **PR #30 em produção (Fly v35, 27/11/2026).**
- **Zerar os dados de teste da DNM&LTDA OBRAS (Diego, 27/11/2026):** `pb_hooks/limpeza-dnm-obras.pb.js`. Roda uma
  vez na primeira subida depois do deploy (marca `limpeza-dnm-obras-2026-11` em `sistema_execucoes`); só a empresa
  `n5n4xt3qq5bn1ld`; a "Construtora Teste DNM (não apagar)" não é tocada. Backup em `pb_data/backups` antes (se
  falhar, não apaga nada) e tudo numa transação, direto no banco (não passa pela API, então as travas da API, como a
  do saldo, continuam sem exceção). Fica só a conta `dnmltda@hotmail.com` (e o funcionário ligado a ela). Sai o
  histórico de operação (lista SAI no arquivo) e os avisos do sino da empresa. Ficam os cadastros (lista FICA), com
  o estoque dos materiais/EPIs em 0, o andamento dos serviços em "Não iniciado", equipamento "em uso" em
  "disponível" e o que apontava para quem saiu em branco. O que ela fez sai no log (`[limpeza-dnm-obras]`).
  Testada localmente na Empresa A depois da bateria do servidor: outras empresas idênticas, não roda de novo, e
  depois dela MOV-2026-0001, o estoque e o ID 02 do próximo funcionário funcionam.
- **PR #31 em produção (Fly v36, snapshot `vs_g44DA17o5BocV16bQON7`).**
- **PR #32 (arquivado congelado):** `pb_hooks/arquivado-congelado.pb.js`. Cadastro excluído (arquivado) não aceita
  mais alteração pela API (403, tentativa registrada); quem estava arquivado e ainda "Ativo" passou a "Inativo".
- **PR #33 (CNPJ do fornecedor):** o mesmo CNPJ com ou sem pontuação conta como repetido (`codigos-unicos-lib.js`).
- **PR #34 (abrir mais rápido no celular):** telas carregadas sob demanda (`React.lazy`) em `frontend/src/App.jsx`;
  login no 4G caiu de 5,0 s para 1,6 s. Se uma parte da tela não baixar, recarrega uma vez e depois mostra
  "Recarregar / Ir para o painel". Publicado na Hostinger em 02/12/2026.
- **Backup diário fora do Fly (Diego, 02/12/2026):** `pb_hooks/backup-diario.pb.js`. Com os Secrets
  `BACKUP_S3_ENDPOINT`, `BACKUP_S3_BUCKET`, `BACKUP_S3_ACCESS_KEY`, `BACKUP_S3_SECRET` (Cloudflare R2) o servidor
  liga o backup automático do PocketBase: todo dia às 03:00 de Brasília (06:00 UTC), banco + arquivos, 7 cópias
  (a mais antiga sai sozinha). Falhou: aviso no sino e e-mail para os titulares. Sem os Secrets nada muda (log
  "backup externo desligado"). Atenção: com o armazenamento externo ligado, a tela de Backups do painel do
  PocketBase passa a mostrar as cópias do R2 (as antigas do volume continuam no volume). Testado com um S3 simulado:
  retenção, falha com aviso no sino e restauração (mesmos 1.303 registros, login OK na cópia restaurada).

**Identidade visual DNM&LTDA, logo do APP OBRA e app instalável (23/10/2026, Claude Code)**
- **Publicado na Hostinger em 23/10/2026:** PR #14 (merge 464f41e). Conferido no navegador: instalável sem erros,
  logo do APP OBRA e logo oficial da DNM&LTDA no login, login do administrador de teste OK, cartão "Instalar" nas
  Configurações, nenhum erro na página. Upload pela API da Hostinger precisa dos cabeçalhos `X-Auth` **e**
  `X-Auth-Rest`.
- **Fly ainda não atualizado** (o PR não mexe em `pb_hooks`; só as telas do endereço fly.dev ficaram antigas):
  falta o token do Fly, que não fica guardado entre sessões.
- **Deploy pelo Windows travava (23/10/2026):** o Cowork rodou `fly deploy` de um clone no Windows; o Git trocou o fim
  de linha do `fly-entrypoint.sh` para CRLF, o `#!/bin/sh` virou `#!/bin/sh\r` e o container não subia ("failed to
  spawn (os error 2)"; a Fly abortou e manteve a imagem pr13-a950d0c). Não tinha relação com o PR #14. Correção:
  `.gitattributes` (LF para `*.sh`, Dockerfile e fly.toml) e o Dockerfile tira o `\r` do entrypoint. Testado:
  imagem montada com arquivos CRLF falha do jeito antigo e sobe com a correção.
- **Só visual** (pedido do Diego): logo oficial (original em `docs/marca/logo-dnm-original.png`; recortes sem
  redesenhar em `frontend/public/`: `logo-dnm.webp` abertura, `marca-dnm.webp` coroa+nome no login, `coroa-dnm.webp`
  menu/carregando). Paleta no `tailwind.config.js`: `marinho` #0A1F4D, `royal` #1E40AF (menu/aba ativa, bordas),
  `ouro` #D09C26 / `ouro-escuro` #A87111 (tirados da coroa; o Diego pediu "mais dourado" que o #E5B339), `creme`
  #F7EFDC só nos cartões do painel. Vermelho só para alerta e estoque baixo. Títulos Playfair Display, textos
  Montserrat. Botão padrão (`ui/button`) dourado.
- Animações em `frontend/src/components/marca/` (Framer Motion, `MotionConfig reducedMotion="user"` no App):
  cartões do painel com inclinação 3D e número contando, ícones dourados 3D em Obras/Materiais/Equipamentos/EPIs/
  Compras, barra animada no andamento do pedido, entrada suave de telas (só opacidade: o menu é fixo) e listas,
  coroa com brilho no login e girando no carregando. CSS respeita `prefers-reduced-motion`.
- **Instalar o app** (pedido do Diego): `public/manifest.json`, ícones `icone-*.png`, `public/sw.js` (guarda só
  `/assets` e imagens da marca; telas e `/api` sempre da internet) e botão "Instalar app" no login e no rodapé do
  menu (`components/marca/BotaoInstalar.jsx`, `lib/instalarApp.js`; no iPhone mostra Compartilhar → Adicionar à
  Tela de Início). Também um cartão "Instalar o APP OBRA" no topo de Configurações (pedido do Diego;
  `CartaoInstalarApp.jsx`, sempre aparece e explica o caminho quando o navegador não oferece o botão). Chrome
  confirmou: instalável, sem erros de manifesto.
- Testes: navegador 26 arquivos, 237 OK / 0 falha; depois dos ajustes, login/pedido/permissões/equipamento 67 OK;
  servidor 310/0.
- **Logo do APP OBRA** (aprovado pelo Diego, 23/10): capacete de obra com volume e a coroa DNM em cima, "APP OBRA"
  (Playfair Black) e "BY DNM&LTDA" (Montserrat Bold). 5 versões + símbolo em `docs/marca/app-obra/` (SVG com letras
  em contorno e PNG 3x, LEIA-ME, gerador `gera-logo.py`) e `docs/marca/app-obra-logo.zip`. No app: ícone de
  instalação/favicon, abertura, login, menu e carregando.
- **Regra do Diego:** onde aparece a empresa, usar **sempre o logo oficial da DNM&LTDA inteiro** (`logo-dnm.webp`,
  sem recorte): painel esquerdo do login e "Sobre a Empresa". Nada de recortes da coroa.

**Titular, limpeza dos testes, empresa de teste e limites (21–22/10/2026, Claude Code)**
- **Publicado e executado em 22/10/2026:** PR #12 (Fly v24); `LIMPEZA_TESTES` e `SENHA_SUPERUSUARIO_TITULAR` colocados
  pelo Claude Code com `flyctl secrets set` a pedido do Diego (v25) e retirados depois (v26). Limpeza feita (backup
  `antes-limpeza-testes-2026-10-22.zip` em pb_data/backups; snapshot `vs_mppD3jlAKVAty1X4aY9D`): saíram o login
  Dn-moraes, a obra "Teste 1", o funcionário de teste, a "Empresa Principal" e os registros de auditoria de teste.
  Ficaram o titular (ID 00) na "DNM&LTDA OBRAS" e a "Construtora Teste DNM (não apagar)" com 15 logins
  (`docs/logins-teste.md`). Login do superusuário do titular conferido (200).
- **Publicado em 22/10/2026:** PR #13 (merge a950d0c), Fly **v27** (snapshot `vs_x88DxQRjgajtkaMZa28w`), boot sem `Erro`;
  Hostinger atualizada (`assets/index-te5nZPSz.js`).
- **G1 (segurança) corrigido em 22/10/2026, aprovado pelo Diego** (`pb_hooks/acesso-dados.pb.js` + `-lib.js`): antes,
  dentro da mesma empresa, qualquer cargo (até Pedreiro e Cliente) lia pela API CPF e salário, contas a pagar/receber,
  compras, clientes, propostas e custos. Agora o servidor filtra no pedido (lista vazia / "não encontrado") as
  tabelas de financeiro, compras, fornecedores, comercial, frota, documentos e perdas/ganhos para quem não é do grupo
  (mesmos cargos que abrem a tela), e esconde na resposta CPF/salário/endereço dos funcionários (só Administrador,
  Diretoria, Gerência, RH e Mestre de Obras), CPF dos acessos (Administrador e RH) e custos/valores de materiais,
  equipamentos, EPIs, obras e saldo do funcionário (gestão). Filtro no pedido, não nas regras, porque outros arquivos
  regravam regras ao ligar. Proteção total do titular ficou presa ao e-mail `dnmltda@hotmail.com` (outra conta marcada
  como dona pode ser desmarcada pelo superusuário).

- **Estado real (levantamento em produção, v23):** um superusuário só (`dnmltda@hotmail.com`, desde 16/10); 2
  empresas ("Default Company" = a do Diego, e "Empresa Principal", vazia); 2 logins (o titular e
  `Dn-moraes@hotmail.com`, Servente de teste); 1 obra e 1 funcionário de teste. Nenhuma variável cria o
  superusuário (Secrets do Fly: só `BREVO_SMTP_LOGIN`, `BREVO_SMTP_KEY`, `FRONT_URL`).
- **Titular protegido** (`pb_hooks/titular.pb.js`): a conta dona do sistema não pode ser apagada, arquivada,
  inativada, bloqueada nem perder cargo/empresa/marca de dono, nem pelo superusuário; a empresa dele não pode
  ser apagada nem arquivada; o ID dele só muda pelo superusuário. E-mails para `*.invalid` não são enviados.
- **Limpeza dos testes** (`pb_hooks/limpeza-testes.pb.js`): roda uma vez com `LIMPEZA_TESTES=sim` nos Secrets do
  Fly (marca em `sistema_execucoes`); faz backup completo antes (`pb_data/backups`); deixa só o titular, a empresa
  dele (renomeada "DNM&LTDA OBRAS", titular com nome e **ID 00**) e a "Construtora Teste DNM (não apagar)".
- **Limites por empresa** (`limites-empresa.pb.js` + `limites-lib.js`): empresa criada pelo cadastro nasce com 10
  logins, 30 funcionários, 300 materiais e 5 obras (0 = sem limite); só titular/superusuário muda.
- **Empresa de teste:** `docs/auditoria/testes/empresa-teste.py` (criar e conferir); logins
  `<cargo>@teste-appobra.invalid` (15 cargos); senhas só com o Diego, fora do repositório.
- **Superusuário:** o Diego não conseguiu entrar em `/_/` pelo "Forgot password" — pendente.
- Ideias para depois em `docs/ideias-futuras.md` (módulos por empresa, demonstração, aviso de protótipo, opinião,
  LGPD, regra do titular quando o app for vendido).

**Ficha de EPI, código de barras e assinatura (21/10/2026, Claude Code)**
- Publicado em 21/10/2026 ~05h: PR #10 (merge 2fa7ff4), Fly **v22** (snapshot antes: `vs_RmmByep69G6skY4YVLB2`), boot
  sem `Erro`; Hostinger atualizada (`assets/index-Pl4xQ9ru.js`). Falta o teste do Diego em produção.
- **Ficha de EPI (cautela) em PDF** (`frontend/src/lib/fichaEpi.js`; EPIs → aba Entregas → "Ficha de EPI do
  funcionário"): todas as entregas do funcionário (data, EPI, CA, quantidade, devolução), assinatura e foto de cada
  uma e o termo de responsabilidade da NR-6 (6.6.1), com linhas para assinar.
- **Correção:** entrega de EPI **assinada não salvava** (campo `assinatura_digital` com limite de 5000 caracteres e
  a assinatura é imagem em texto; aparecia "Must be no more than 5000 character(s)"). Limite agora 300000
  (`foto-retirada.pb.js`).
- **Código de barras da embalagem** (`pb_hooks/codigo-barras.pb.js` + `-lib.js`, `components/LeitorCodigo.jsx`):
  campo `materiais.codigo_barras` (sem repetir na empresa), lido pela câmera no cadastro do material; no Estoque,
  "Registrar Entrada/Saída" tem "Ler código de barras" que escolhe o material; a tela QR Code também lê o código
  de barras e abre o material.
- **Quem muda o quê nos dados das pessoas** (`pb_hooks/meus-dados.pb.js`, regra do Diego 21/10): no Meu Perfil a
  pessoa muda só nome de login, telefone, foto e senha; **e-mail e ID nunca mudam**; nome completo, cargo, empresa
  e situação só pelo administrador (pedido para mudar o próprio cargo/ID é recusado). Cadastro de funcionário:
  antes **qualquer pessoa da empresa alterava qualquer cadastro** (CPF, salário); agora Administrador, RH e Mestre
  de Obras cadastram e editam; Diretoria, Gerência, Engenheiro e Almoxarife só colocam/tiram da obra; os demais
  nada. Tela Meu Perfil: nome completo e e-mail só leitura.

**Etapa 5 e câmera (20/10/2026, Claude Code, pedido do Diego "faça tudo antes dos testes")**
- Publicado em 20/10/2026 ~23h: PR #9 (merge ba88ee4), Fly **v21** (snapshot antes: `vs_jRRDMv7eYpes2PAbj6w`),
  boot sem `Erro`; nenhuma das tabelas duplicadas travadas tinha dados em produção. Hostinger atualizada
  (`assets/index-DfxfHyCW.js`). Falta o teste do Diego em produção.
- **Foto de quem retira** (`pb_hooks/foto-retirada.pb.js`, regra do aceite em `fluxo-material.pb.js`; tela
  `components/FotoRetirada.jsx` e `FotoProtegida.jsx`): na retirada do material (aceite de quem pediu ou registro
  do almoxarifado no balcão), na entrega de EPI e no empréstimo de equipamento a câmera do aparelho abre, conta
  3 segundos e tira a foto da pessoa sozinha (ou escolhe uma foto). Obrigatória no servidor, não pode ser trocada
  depois e protegida (só abre com login de quem vê o registro). Aparece na solicitação, na lista de entregas de
  EPI e em "Emprestados agora". Campo `foto_retirada` em `solicitacoes`, `epis_entregas` e `emprestimos`
  (+ `solicitacoes.retirada_registrada_por`). Câmeras fixas (CFTV) não fazem parte: é a câmera do celular/tablet.
- **Passar equipamento para outra pessoa** (`emprestimo-equipamento.pb.js`, tela Equipamentos → "Emprestados agora"):
  quem está com o equipamento (ou a gestão) passa direto para outro funcionário dizendo onde estão (andar/setor) e
  com a foto da troca. O empréstimo de quem passou fecha como "Repassado" e abre outro para quem recebeu
  (`emprestimos.repassado_de`, `local_entrega`); o histórico do equipamento guarda de quem para quem e o local.
  Com local e hora registrados, a troca pode ser achada nas câmeras fixas da obra.
- **Dono do sistema como campo** (`pb_hooks/dono-lib.js` + `dono-sistema.pb.js`): `users.dono_sistema` substitui
  o e-mail fixo nas regras e hooks (os e-mails de contato/remetente continuam). No boot o campo é criado, a conta
  `dnmltda@hotmail.com` é marcada e as regras antigas no banco são trocadas. Só o superusuário (painel `/_/`)
  liga ou desliga; pela API ninguém se torna dono.
- **QR Code no app** (`pages/QRCodeModule.jsx`, `components/CodigosItem.jsx`, bibliotecas `qrcode` e `jsbarcode`):
  etiqueta de um item real (material, equipamento, EPI) gerada no aparelho; o QR guarda o link
  `/qrcode?ler=tipo:id` (a câmera comum do celular abre o app no item); leitura registrada em `qrcode_leituras`
  da empresa; item no menu (Suprimentos → QR Code). Equipamentos: QR e código de barras também locais (antes
  api.qrserver.com e bwipjs-api.fly.dev).
- **Tabelas duplicadas** (`seguranca-etapa1.pb.js`, `SEG_DUPLICADAS`): as que nenhuma tela usa (empresa, veiculo,
  epi_entrega, epi_funcionario, pedidos_compra, aprovacoes_compra, recebimentos, qr_scans, solicitacoes_compra) ficam travadas para gravação; dados antigos guardados. O log do
  boot lista as que têm dados. Não foi feita a fusão com migração de dados (companies/empresas,
  audit_logs/auditoria, campos inglês/português): mexe em dados de produção e fica para a checagem antes de vender.
- Hierarquia: conferida na tela — Almoxarife/Engenheiro/Administrador mostram Júnior/Pleno/Sênior; cargos de obra
  mostram Ajudante/Oficial/Encarregado.
- Testes: servidor `audit_tests.py` 279/0; navegador com câmera de teste (novos `qrcode.mjs`, que lê o QR pela câmera,
  e `equipamento-repasse.mjs`); todos os 27 testes de tela passam.

**Pendente / ideias do Diego**
- Câmeras fixas (CFTV) no almoxarifado: fora do app por enquanto.
- E-mails no spam: Diego aceita por enquanto (domínio próprio no futuro).

## 0. Atualização 19/10/2026 (Claude Code) — o que aconteceu depois da primeira versão deste documento

**Publicado em produção**
- Etapas 1 a 4 (PR #3) e as correções abaixo (PRs #4 e #5) estão no ar: **deploy v16** no Fly feito pela Cowork
  logo após o merge do PR #5 ("Released v16 ... Complete, took 71s"). Conferido de fora: as telas servidas pelo
  Fly são as da `main` e `/api/health` responde.
- **PR #4** — `pb_hooks/id-lib.js`: ao procurar "a mesma pessoa" pelo e-mail, ignora cadastros excluídos
  (`deleted_at` lido com `getString()`, `is_active = false`); antes reaproveitava o `id_unico` de um excluído e
  dava "Value must be unique" em `company_id`/`id_unico`. `.zip` regerado.
- **PR #5** — `pb_hooks/acesso-email-reuso.pb.js` (novo): criar acesso com e-mail que já esteve num acesso
  excluído/convite não aceito libera o e-mail do antigo (vira `arquivado.<id>@arquivado.invalid`) e, se era do
  mesmo funcionário, passa o número para o novo; mensagens claras para acesso ativo, outra empresa e outro
  funcionário com o mesmo e-mail. Tela Funcionários: na edição, "Criar acesso ao sistema e enviar convite (ou
  reenviar…)"; erro real na tela ("<campo> já está em uso").

**Login do Diego (`dn-moraes@hotmail.com`) — causa raiz encontrada (PR #6)**
- Sintoma: convite e "Esqueci minha senha" chegam (no spam do Hotmail), a senha é trocada, mas o login diz
  "Conta inativa".
- Causa: o convite cria o acesso como **Inativo**; quem ativa é o botão **"Criar minha senha"** do convite
  (`activate-invite.pb.js`). O "Esqueci minha senha" só trocava a senha — a conta continuava Inativa.
- Correção (PR #6): para convite pendente, "Esqueci minha senha" **reenvia o convite** (link novo de 7 dias; o
  anterior deixa de valer); excluir um acesso apaga o convite pendente (não reativa); a tela de login explica o
  que fazer; desligado o hook antigo `send-password-reset.pb.js` (mandaria um 2º e-mail errado). Teste
  `testes/navegador/convite-esqueci.mjs` 9/9.
- Para o Diego entrar **antes** do PR #6: abrir o e-mail "Seu acesso ao APP OBRA" (spam) e usar "Criar minha
  senha" (o link do convite continua valendo 7 dias; o "Esqueci minha senha" não o invalidou). Depois do PR #6
  publicado, basta usar "Esqueci minha senha" que chega o convite.

**Erro no boot do v16 — `[fix-funcionarios-id-unico] ... UNIQUE constraint failed` (explicado e corrigido no PR #6)**
- Dois hooks disputavam o mesmo índice, em ordem aleatória a cada boot: `seguranca-etapa1.pb.js` deixa
  `idx_funcionarios_id_unico` **parcial** (`WHERE deleted_at = ''`, de propósito: excluído não trava o número) e
  o hook antigo em `log-security-event.pb.js` tentava trocar pela versão sem o `WHERE`. Com um funcionário
  excluído e um ativo com o mesmo número, a troca falha e é desfeita — **a proteção (índice parcial) continua**;
  o erro era só barulho. Ele também mostra que existe em produção um funcionário **excluído** com ID "10"
  (a API esconde os excluídos; por isso a Cowork só via um).
- Correção: o hook antigo só age se o índice ainda não for por empresa. Reproduzido localmente: versão antiga
  6/6 boots com o erro; nova, 0/5, índice parcial mantido.
- Consulta só-leitura para conferir no banco (via `fly ssh console`): ver a mensagem do Code de 19/10 —
  `sqlite3 -readonly /data/data.db` com as seções users / funcionarios / IDs repetidos / índices.

**Pendente**
- Roteiro de testes manuais (9 itens, `docs/PUBLICAR-COWORK.md` passo 9) — fazer com o Diego, item por item.
- Remetente dos e-mails: `dnmltda@hotmail.com` cai no spam do Hotmail; o profissional é domínio próprio
  autenticado no Brevo e `SMTP_SENDER_EMAIL` nos Secrets do Fly.
- Hierarquia (Júnior/Pleno/Sênior) "sumiu" segundo o Diego: localmente aparece no cadastro e na lista de
  Funcionários; falta ele dizer em qual tela.
- O Code não tem acesso ao Fly nem à Brevo nesta sessão: diagnósticos em produção dependem do Diego/Cowork
  (ou de um `FLY_API_TOKEN` de leitura nas variáveis do ambiente do Claude Code).

## 1. Papéis (sem mudança)

- **Claude Code**: código (servidor `pb_hooks/` e telas `frontend/`), testes, documentação no repositório.
- **Cowork**: painéis — Fly.io (deploy, Secrets, snapshot), Brevo, Hostinger, navegador.
- Passos sensíveis (colar secret, apertar Merge/Deploy): **o Diego faz**; quem prepara deixa a tela pronta.
- Regra de ouro: **nada em produção ou no schema sem testar antes num ambiente local isolado.**

## 2. Como publicar (resumo — o completo está em `docs/PUBLICAR-COWORK.md`)

1. Snapshot do volume `appobra_data` (Fly.io → `appobra-backend` → Volumes).
2. Brevo: revogar a chave SMTP antiga (ficou exposta no histórico do GitHub, repositório público) e usar a nova.
3. Secrets do Fly: `BREVO_SMTP_LOGIN`, `BREVO_SMTP_KEY` (Diego cola), `LIMPEZA_INICIAL=sim` (confirmar com o
   Diego: deixa só o `dnmltda@hotmail.com`), opcionais `FRONT_URL`, `SMTP_SENDER_EMAIL`, `CONTATO_EMAIL`.
4. Merge da branch no `main` (link no roteiro) → deploy.
5. Conferir as linhas esperadas nos logs; depois tirar `LIMPEZA_INICIAL`.
6. Se o app é aberto pelo endereço da Hostinger: subir lá o conteúdo de `pb_public/` e pôr esse endereço em `FRONT_URL`.
7. Teste rápido em produção (9 itens no roteiro). Desfazer: Releases → versão anterior; snapshot → restore.

## 3. O que foi feito (Code, 18/10/2026)

Documentos: `docs/auditoria/2026-10-18-auditoria-completa.md` (relatório + "Andamento"),
`etapa1-seguranca.md`, `etapa2-estoque.md`, `etapa3-telas.md`, `etapa4-fluxos.md`, `anexo-frontend.md`.

**Etapa 1 — Segurança (servidor)**
- 29 tabelas não separavam empresas → agora separam (com preenchimento dos registros antigos).
- Funcionário conseguia virar administrador e apagar dados de outra empresa → corrigido.
- Logs de auditoria imutáveis; campos "únicos" passaram a ser por empresa; geradores de código por empresa
  (só o primeiro fornecedor/compra/EPI/veículo do sistema inteiro era salvo).
- Compras e Equipamentos não salvavam pela tela; EPIs perdiam ~24 campos → corrigido.

**Etapa 2 — Estoque confiável**
- Saldo calculado só pelo servidor, nunca negativo, em transação; movimentação lançada não se edita
  (cancelar estorna); compra recebida entra no estoque sozinha.

**Etapa 3 — Telas**
- Compras com listas funcionando; login por ID e por usuário; "Esqueci minha senha" com e-mail em português;
  troca de senha no perfil; "Fale conosco" real; excluir = arquivar; um mapa único de permissões
  (`frontend/src/lib/permissoes.js`); texto livre → listas em vários formulários.
- **Pedidos do Diego:** ID por ordem de chegada (01, 02… por empresa, nunca muda nem é reaproveitado);
  empresa nova começa com **estoque vazio** + sugestões de materiais; limpeza única deixando só o
  `dnmltda@hotmail.com` (`pb_hooks/limpeza-inicial.pb.js`, só com `LIMPEZA_INICIAL=sim`).

**Etapa 4 — Fluxos do documento mestre**
- 4.1 Material de consumo: pedido com itens → aprovar → separar → entregar (baixa no estoque) → confirmar recebimento.
- 4.2 Equipamento: emprestar → receber de volta conferindo o estado (bom / manutenção / quebrado / perdido).
- 4.3 Divergência: "Conferir estoque" com motivo; Administrador/Diretoria/Gerência/Engenheiro autorizam;
  o **servidor** agora decide quem aprova movimentação.
- 4.4 **Ocorrências** (módulo novo): registro com fotos, gravidade, e-mail para a chefia se for "Alta".
- 4.5 Alerta de estoque mínimo: sininho + e-mail, quadro "Materiais acabando" com "Pedir compra".
- E-mails: padrão único com botão e remetente "DNM&LTDA OBRAS"; **o convite de funcionário apontava para o
  endereço antigo da Hostinger (`midnightblue-chamois…`) e não abria** → corrigido (usa `FRONT_URL` ou o Fly).

**Testes** (rodar antes de cada publicação): `docs/auditoria/testes/audit_tests.py` (servidor) e
`docs/auditoria/testes/navegador/*.mjs` (14 roteiros clicando nas telas) — instruções nos `README.md` de lá.

## 4. Decisões novas (valem daqui para frente)

- Ajustes de schema e regras continuam em **hooks `onBootstrap` idempotentes** (`pb_hooks/`), não em migrations.
- Hooks JSVM: cada handler roda isolado — funções compartilhadas ficam em módulos `*-lib.js` carregados com
  `require()` dentro do handler. Campo de data vazio é objeto (truthy): usar `getString()`.
- Remetente `dnmltda@hotmail.com` tende a cair no spam: o profissional é um domínio próprio autenticado no
  Brevo (DKIM/SPF) e pôr o endereço em `SMTP_SENDER_EMAIL`.
- Mestre de Obras lança movimentação, mas **não autoriza diferença de estoque** (se o Diego quiser, é ajuste pequeno).
- O estoque é um só (almoxarifado central): "saldo de outras obras antes de comprar" não se aplica hoje.

## 5. Pendente

- **Publicar** (Cowork, `docs/PUBLICAR-COWORK.md`).
- **Backup diário:** criar o bucket no Cloudflare R2, pôr os 4 Secrets `BACKUP_S3_*` no Fly, deploy e conferir
  no dia seguinte a primeira cópia no R2 (log `[backup-diario] backup gravado`).
- Ideias ainda não começadas: alerta de servidor fora do ar; deploy automático; telas escondidas no menu.
- Etapa 5 — limpeza: unificar tabelas duplicadas e campos inglês/português (com migração de dados); QR Code
  gerado no app; "superadmin" como campo em vez do e-mail fixo. Melhor fazer **depois** de publicar.
- Menores: estoque de EPI ainda calculado na tela; limite de tentativas de login no servidor; bug antigo do
  Diego editar o próprio cadastro de funcionário (separação `users` × `funcionarios`) não foi retomado;
  domínio próprio para os e-mails.
- Da lista do Easytool ainda não feitos: cautela/ficha de EPI com assinatura e PDF; QR pela câmera;
  compra com recebimento parcial.

## 6. Contexto mantido da versão anterior (resumo)

- Arquitetura: React + Vite (telas, hoje também servidas pelo próprio Fly em `pb_public/`) + PocketBase no
  Fly.io (`appobra-backend`, região `gru`, volume `appobra_data`). Hostinger antiga com PocketBase Node
  (`midnightblue-chamois-688707.hostingersite.com`) está **obsoleta**.
- Empresa principal `cjly25lkal4kq1a`; admin `dnmltda@hotmail.com` (ID 01, Administrador).
- Documentação mestre (16 módulos, 4 fluxos, regras de integridade), visão "APP GERAL FINAL", concorrentes
  (Easytool, ALVA, Mais Controle, InvenTree) e boas práticas de teste: ver a versão anterior deste documento
  e a memória da Cowork.

## Protocolo de transição Code ↔ Cowork (sem mudança)

Quem encerra atualiza este documento (o que foi feito, testado, pendente e decisões novas) e deixa o
prompt de retomada pronto. Objetivo: quem retoma nunca precisa perguntar "onde paramos".

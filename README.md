# GLPI KB Copy

Botões para copiar blocos de código da base de conhecimento, sem inserir controles no conteúdo salvo do artigo.

## Problema e recursos

Selecionar comandos manualmente pode perder espaços e quebras de linha. O plugin copia o texto de `<code>` dentro de `<pre>` (ou do próprio `<pre>`), mantém o artigo intacto e não adiciona botões enquanto o conteúdo está em edição.

- Clipboard API em contexto seguro; alternativa com textarea temporária quando indisponível.
- Mensagem de sucesso ou falha acessível, com restauração do rótulo.
- Acompanha conteúdo carregado dinamicamente, rolagem e redimensionamento.
- Oculta botões em blocos fora da área visível e na impressão.
- Não cria tabelas, configurações, endpoints ou chamadas de rede.

## Estrutura e compatibilidade

`kbcopy/setup.php` registra os assets apenas nas rotas `front/knowbaseitem.php` e `front/knowbaseitem.form.php`. O JavaScript procura `[data-glpi-kb-content]` e mantém os botões fora do DOM do artigo; o CSS ajusta a área de leitura.

Compatibilidade declarada: **GLPI 12.x**. O navegador precisa oferecer Map/Set, MutationObserver e requestAnimationFrame; ResizeObserver é opcional. HTTPS é recomendado para a Clipboard API. O fallback depende da política do navegador e pode ser recusado.

A validação deste projeto é local: testes com DOM simulado e análise sintática PHP/JavaScript. Não equivale a homologação em uma instalação GLPI nem comprova comportamento do clipboard real em todos os navegadores.

## Instalação segura no laboratório

1. Faça backup da instalação GLPI e confirme a versão e as permissões administrativas.
2. Copie **somente `kbcopy/`** para o diretório de plugins do laboratório, preservando o nome `kbcopy`.
3. Em Configurar → Plugins, instale e ative o plugin.
4. Abra um artigo sintético com um bloco `<pre><code>`, copie e compare o resultado com o texto original. Entre no editor e confirme a ausência dos botões.
5. Teste rolagem, conteúdo dinâmico e impressão no navegador escolhido antes de qualquer adoção.

Não há configuração adicional. Não instale a pasta `tests/` no servidor web.

### Reversão

Desative o plugin no GLPI; se necessário, desinstale e remova apenas `plugins/kbcopy`. Recarregue a página para descarregar os assets. Não há migração de banco nem alteração persistente dos artigos a reverter.

## Testes sem dependências externas

Pré-requisitos: Node.js com `node:test` (20+) e PHP CLI compatível com o GLPI escolhido.

```sh
node --test tests/kbcopy.test.cjs
node --check kbcopy/public/js/kbcopy.js
php -l kbcopy/setup.php
php -l kbcopy/hook.php
php tests/hooks.php
```

Os testes exercitam cópia literal, fallback, falhas, modo de edição, remoção dinâmica, inicialização idempotente e visibilidade. O fixture PHP verifica o roteamento de assets, os metadados e os hooks sem carregar GLPI.

## Licenciamento

Distribuído sob **GPL-3.0-or-later**, conforme os avisos preservados em `setup.php` e no JavaScript. Consulte [LICENSE](LICENSE). Dependências e GLPI mantêm seus próprios termos.

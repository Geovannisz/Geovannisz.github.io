# geovanni.dev

Portfólio bilíngue de Geovanni Fernandes Garcia. Abra index.html diretamente ou execute `python -m http.server 8080` na raiz. Não há instalação de dependências nem etapa de build. O GitHub Pages usa a raiz de main e o domínio em CNAME.

## Manutenção

- index.html contém o texto em português e as traduções em data-en, além dos símbolos SVG.
- site.js reúne os projetos, as redes e a interação com o céu. observatory.js desenha o calendário e calcula a resposta angular de 36 elementos isotrópicos. A geometria e o fator de arranjo são adaptações do [Layout Generator](https://github.com/Geovannisz/LayoutGeneratorBINGO/tree/fa137a897229d5eddb684ad68c52bc37940f3767/js). O modelo idealizado permite comparar a espiral de três braços e a grade 6 × 6 com o mesmo raio.
- site.css controla o layout, os movimentos e a preferência de movimento reduzido.
- O botão de currículo aponta ao Lattes. O PDF de candidatura não integra o site.
- O número do WhatsApp vinculado no perfil do GitHub está no endereço wa.me. A foto é o avatar público do GitHub.

## Divulgação e materiais

[Dois Físicos e um Vetor](https://www.youtube.com/@doisfisicos) alcançou mais de 850 mil visualizações. O grupo [Astronomia e Astrofísica](https://www.facebook.com/groups/181112585774626) ultrapassou 285 mil membros. O site também reúne aulas, exercícios e um tutorial de LaTeX.

O gráfico interativo usa as 580 linhas de [dados.csv](https://github.com/Geovannisz/SN_Ia/blob/5c5791471228c8ccc5cc1f2d9ac941ed058704c5/dados.csv) ordenadas por redshift. A escala horizontal é logarítmica. As setas do teclado percorrem as observações no controle deslizante.

## Fontes editoriais

- [GitHub e métricas de divulgação](https://github.com/Geovannisz), [perfil público](https://geovanni.bio), [Medium no README do COF](https://github.com/Geovannisz/COF), [IF-USP](https://web.if.usp.br/cg/pt-br/users/geovanni), [BINGO](https://bingotelescope.org/team/geovanni-fernandes-garcia/), [EF SET](https://cert.efset.org/BLqw63) e currículo fornecido pelo autor.
- Os projetos apontam aos repositórios originais. O [I BINGO-ABDUS Meeting](https://www.even3.com.br/e/i-bingo-abdus-meeting-science-technology-and-development-522109) consta na seção de apresentações.
- A arte de Sagittarius A* foi gerada para esta página. A [imagem observacional do EHT](https://www.eso.org/public/news/eso2208/) está vinculada no diálogo da abertura. A animação de sinal é decorativa.

Fontes Manrope, Space Grotesk e IBM Plex Mono e ícones Lucide com licenças em assets. Símbolos de marcas via Simple Icons e desenho vetorial. As marcas pertencem aos respectivos titulares.

## Atualização diária

O frontend lê metrics.js localmente e nunca recebe credenciais. Para atualizar manualmente com Python 3.11+ e GitHub CLI autenticado, execute `python scripts/metrics.py`. O comando consulta a API GraphQL para as contagens e o calendário, e a API REST para releases e tráfego. O código de saída 2 indica atualização parcial. Em caso de falha na coleta de tráfego, os dias anteriores são preservados. O parâmetro `--skip-traffic` renova apenas as demais métricas.

- A tarefa GeovanniDev-Metrics do Windows executa `python -B scripts/metrics.py --publish` às 06h37 locais. Com a sessão e o GitHub CLI autenticados, publica apenas metrics.js pela API de conteúdo, verificando o SHA antes de gravar. O restante do clone não é enviado.
- Às 11h37 UTC, o GitHub Actions verifica se já houve atualização no dia. Caso necessário, atualiza as métricas públicas. Para consultar tráfego também no Actions, use o segredo TRAFFIC_TOKEN com acesso de leitura a Administration nos projetos selecionados.
- Cada data UTC tem uma única contagem. A base inicial usa a média diária das primeiras 14 datas disponíveis multiplicada pelos dias anteriores sem registro. Quando a amostra inicial é zero em um projeto científico, a base usa a mediana das taxas diárias dos seis projetos de ciência. A partir daí são somadas as diferenças por data. Somente dias encerrados entram na conta. [API de tráfego](https://docs.github.com/en/rest/metrics/traffic#get-page-views).
- O calendário apresenta o período anual padrão do GitHub ou um ano civil. Os totais seguem a atribuição de contribuições do GitHub e podem incluir outras categorias além de commits, pull requests e reviews. Dias ativos são datas com pelo menos uma contribuição. A visibilidade das contribuições depende da conta que faz a coleta. Nenhum nome de projeto privado é incluído.

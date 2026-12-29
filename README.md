# geovanni.dev

Portfólio bilíngue de Geovanni Fernandes Garcia. Abra index.html diretamente ou execute `python -m http.server 8080` na raiz. Não há instalação de dependências nem etapa de build. O GitHub Pages usa a raiz de main e o domínio em CNAME.

## Manutenção

- index.html contém o texto em português e as traduções em data-en, além dos símbolos SVG.
- site.js reúne os projetos, as redes e a interação com o céu. observatory.js desenha o calendário e calcula a resposta angular de 36 elementos isotrópicos. A geometria e o fator de arranjo são adaptações do [Layout Generator](https://github.com/Geovannisz/LayoutGeneratorBINGO/tree/fa137a897229d5eddb684ad68c52bc37940f3767/js). O modelo idealizado permite comparar a espiral de três braços e a grade 6 × 6 com o mesmo raio.
- site.css controla o layout, os movimentos e a preferência de movimento reduzido.
- O botão de currículo aponta ao Lattes. O PDF de candidatura não integra o site.
- O número do WhatsApp vinculado no perfil do GitHub está no endereço wa.me. A foto é o avatar público do GitHub.

## Fontes editoriais

- [GitHub e métricas de divulgação](https://github.com/Geovannisz), [perfil público](https://geovanni.bio), [Medium no README do COF](https://github.com/Geovannisz/COF), [IF-USP](https://web.if.usp.br/cg/pt-br/users/geovanni), [BINGO](https://bingotelescope.org/team/geovanni-fernandes-garcia/), [EF SET](https://cert.efset.org/BLqw63) e currículo fornecido pelo autor.
- Os projetos apontam aos repositórios originais. O [I BINGO-ABDUS Meeting](https://www.even3.com.br/e/i-bingo-abdus-meeting-science-technology-and-development-522109) consta na seção de apresentações.
- A arte de Sagittarius A* foi gerada para esta página. A [imagem observacional do EHT](https://www.eso.org/public/news/eso2208/) está vinculada no diálogo da abertura. A animação de sinal é decorativa.

Fontes Manrope, Space Grotesk e IBM Plex Mono e ícones Lucide com licenças em assets. Símbolos de marcas via Simple Icons e desenho vetorial. As marcas pertencem aos respectivos titulares.

## Atualização diária

O frontend lê metrics.js localmente e nunca recebe credenciais. Para atualizar manualmente com Python 3.11+ e GitHub CLI autenticado, execute `python scripts/metrics.py`. O comando consulta a API GraphQL para as contagens e o calendário, e a API REST para releases e tráfego. O código de saída 2 indica atualização parcial. Em caso de falha na coleta de tráfego, os dias anteriores são preservados. O parâmetro `--skip-traffic` renova apenas as demais métricas.

- O coletor local está configurado no Agendador de Tarefas do Windows como GeovanniDev-Metrics às 06h37 locais. Usa a sessão de login e o GitHub CLI, sem push. Se mover o clone, ajuste o diretório de trabalho da tarefa. A tarefa atualiza o arquivo na cópia local, independentemente da versão publicada.
- Após o envio à main, .github/workflows/metrics.yml roda às 09h37 UTC e também aceita execução manual. O workflow grava metrics.js na main e solicita a reconstrução do GitHub Pages. A branch precisa aceitar commits do GitHub Actions. O workflow ainda não foi executado remotamente.
- Para tráfego no Actions, configure o segredo TRAFFIC_TOKEN com um token fine-grained limitado aos nove repositórios dos cartões, permissão Administration de leitura. Sem ele, o workflow preserva a série existente de visitas e atualiza os demais números. [Permissões e janela de 14 dias](https://docs.github.com/en/rest/metrics/traffic#get-page-views).
- A série começa em 15/12/2026 ou na data de criação do repositório, se posterior. A chave de cada dia é a data UTC. Recoletas substituem os registros coincidentes, preservando dias anteriores. O dia em curso fica de fora. Janelas perdidas aparecem como lacunas. Downloads das releases públicas dos dois mods incluem todos os arquivos, sem deduplicar pessoas.
- O calendário apresenta o período anual padrão do GitHub ou um ano civil. Os totais seguem a atribuição de contribuições do GitHub e podem incluir outras categorias além de commits, pull requests e reviews. Dias ativos são datas com pelo menos uma contribuição. A visibilidade das contribuições depende da conta que faz a coleta. Nenhum nome de projeto privado é incluído.

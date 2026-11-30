# pgats-k6-trabalho-final

Trabalho final da disciplina de Automação de Testes de Performance da Pós-graduação em Automação de Testes. O projeto contém cenários k6 para criação de pets, com duas formas de modelar a carga.

## Estrutura

- `tests/modeloCargaFechado.js`: cenário com modelo de carga fechado, controlado pelo número de usuários virtuais e por estágios.
- `tests/modeloCargaAberto.js`: cenário com modelo de carga aberto, controlado pela taxa de chegadas de iterações.
- `helpers/requests/login.js`: request de autenticação.
- `helpers/requests/pets.js`: request para cadastrar um pet.
- `helpers/utils/dataGenerator.js`: carrega e sorteia os tipos de pet da massa de dados.
- `fixtures/massaDeDados.json`: dados usados pelo teste data driven.

## Conceitos aplicados

### Rampup e rampdown (stages)

Em `tests/modeloCargaFechado.js`, `options.stages` descreve a evolução dos VUs: sobe até 10 em 5 segundos, mantém 10 por 10 segundos e reduz a 0 em 3 segundos. Isso representa rampup, patamar e rampdown.

### Think time (sleep)

Ainda em `tests/modeloCargaFechado.js`, o `sleep(1)` ao final de cada iteração simula uma pausa de um segundo entre ações do usuário virtual. O cenário aberto não inclui essa pausa.

### Checks

Os dois scripts verificam com `check` se o cadastro retornou status HTTP 201. A função `setup` também verifica se o login retornou status 200 antes de fornecer o token ao cenário.

### Thresholds

`tests/modeloCargaFechado.js` define limites para a duração média e o percentil 95 de `http_req_duration`, além da taxa máxima de falhas em `http_req_failed`. O k6 usa esses limites para indicar se os critérios de desempenho foram atendidos. O arquivo de modelo aberto não declara thresholds.

### Geração dinâmica de dados únicos

Nos dois arquivos de teste, `nomePet` combina o ID do VU, o número da iteração e `Date.now()`. Essa composição gera nomes variáveis para os cadastros de pets e reduz a chance de repetição.

### Reaproveitamento de dados de outra request

Em ambos os scripts, `setup()` chama `realizarLogin`, definido em `helpers/requests/login.js`, extrai o token da resposta e o retorna. O k6 passa esse retorno como `data` para a função `default`; o valor é encaminhado a `postPet` e enviado no header `Authorization` como Bearer token.

### Variáveis de ambiente

Os dois scripts obtêm a URL base de `__ENV.BASE_URL`, com fallback para `http://localhost:3000`. É possível apontar o teste para outro ambiente definindo `BASE_URL` na execução do k6.

### Massa de dados externa e SharedArray (Data Driven Test)

`helpers/utils/dataGenerator.js` lê `fixtures/massaDeDados.json` com `open()` e carrega os registros em um `SharedArray` chamado `pets`. A função `gerarTipoPet()` escolhe um registro aleatório e fornece o campo `tipo` ao cadastro. Assim, os dados de entrada variam a cada iteração dentro do conjunto mantido pelo teste.

### Função setup

`setup()` aparece nos dois scripts. Ela executa o login uma vez antes das iterações do cenário, valida a resposta e disponibiliza o token retornado para as funções `default`.

### Métricas customizadas

Os dois cenários criam `Trend`, `Counter` e `Rate` em `k6/metrics`: `post_pet_duration` registra a duração do cadastro, `post_pets_reqs` conta as requests e `post_pets_failed` registra se cada cadastro falhou. Os valores são atualizados após o `check`.

### Modelo fechado (carga baseada em VUs)

`tests/modeloCargaFechado.js` usa `options.stages` para definir a quantidade de usuários virtuais ao longo do tempo. Cada VU executa uma iteração e aguarda o think time antes de iniciar a próxima; a taxa de requests resulta desse ciclo e não é fixada diretamente.

### Modelo aberto (carga baseada em throughput)

`tests/modeloCargaAberto.js` configura o executor `constant-arrival-rate`, com taxa de 10 iterações por segundo durante 20 segundos, `preAllocatedVUs: 10` e `maxVUs: 15`. Nesse modelo, o k6 tenta manter a taxa de chegada definida, ajustando os VUs disponíveis conforme necessário.

### Modularização

As responsabilidades das requests e da geração de dados ficam em módulos separados: os testes importam `realizarLogin` de `helpers/requests/login.js`, `postPet` de `helpers/requests/pets.js` e `gerarTipoPet` de `helpers/utils/dataGenerator.js`. Isso permite reutilizar essas operações nos cenários fechado e aberto.

## Execução

Com o k6 instalado e a API disponível na URL desejada, execute um dos cenários:

```bash
k6 run tests/modeloCargaFechado.js
k6 run tests/modeloCargaAberto.js
```

Para informar outra URL base no Git Bash, defina `BASE_URL` ao executar:

```bash
BASE_URL=http://localhost:3000 \
k6 run tests/modeloCargaFechado.js
```

### Dashboard e relatório HTML

O dashboard web do k6 pode ser habilitado com `K6_WEB_DASHBOARD=true`. Para exportar automaticamente o relatório HTML ao final da execução, defina também `K6_WEB_DASHBOARD_EXPORT` com o nome do arquivo. O nome correto da variável é `K6_WEB_DASHBOARD_EXPORT` (com um único `_` entre `WEB` e `DASHBOARD`).

No Git Bash, execute cada cenário com seu próprio nome de relatório:

```bash
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_PERIOD=1s K6_WEB_DASHBOARD_EXPORT=relatorio-modelo-fechado.html \
k6 run tests/modeloCargaFechado.js

K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_PERIOD=1s K6_WEB_DASHBOARD_EXPORT=relatorio-modelo-aberto.html \
k6 run tests/modeloCargaAberto.js
```

Execute os comandos a partir da raiz do projeto. O k6 mostra o dashboard durante a execução (por padrão em `http://localhost:5665`) e salva o HTML no diretório atual quando cada teste termina. O período do dashboard foi definido como `1s` para que os cenários deste projeto, que duram menos de 30 segundos, possam incluir gráficos no relatório; a documentação informa que os gráficos dependem de uma duração maior que três vezes o período configurado. Consulte o [guia oficial do Web Dashboard do k6](https://grafana.com/docs/k6/latest/results-output/web-dashboard/) para opções adicionais.

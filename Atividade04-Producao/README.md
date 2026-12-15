# Morada • Lab 04 online

O Render pode servir o sistema inteiro em um único endereço HTTPS. O Docker compila o React e inclui as telas no JAR do Spring Boot. O banco PostgreSQL fica no Neon. Assim, o computador da apresentação pode ser desligado. A etapa da Vercel é opcional.

## 1. Preparar o repositório

1. Acesse [GitHub](https://github.com/new) e crie um repositório privado chamado morada-lab04. Deixe o repositório vazio.
2. Clique em **uploading an existing file**. Se o repositório já tiver um README, use **Add file → Upload files**.
3. Abra a pasta Atividade04-Producao e arraste o conteúdo dela para a página. Envie as pastas backend e frontend, o Dockerfile, render.yaml, README.md e os arquivos de configuração. Evite enviar o ZIP ou a pasta superior do computador.
4. Clique em **Commit changes**. Confira se Dockerfile, render.yaml, frontend e backend aparecem logo na primeira página do repositório. Se os dois primeiros ficarem dentro de outra pasta, o Render não vai encontrá-los automaticamente.

## 2. Criar o banco

1. Entre no [Neon](https://console.neon.tech/) e crie um projeto gratuito chamado morada-lab04. Prefira PostgreSQL 16, região AWS US East (N. Virginia) e banco padrão neondb. Use um banco vazio e exclusivo para o laboratório.
2. Clique em **Connect**. Desative **Connection pooling** para obter a conexão direta. Selecione a opção de parâmetros separados, quando disponível. Deixe essa tela aberta.
3. O Render vai pedir os três valores abaixo. Se aparecer uma única linha como `postgresql://USUARIO:SENHA@HOST/neondb?sslmode=require`, use os campos exibidos pelo Neon para evitar copiar caracteres codificados. Mantenha as credenciais fora do código e de capturas de tela.

| Campo no Render | Valor no Neon |
| --- | --- |
| DB_HOST | Somente o endereço do servidor, de ep- até .neon.tech, sem protocolo, porta ou barra |
| DB_USER | Role ou usuário do banco, geralmente neondb_owner |
| DB_PASSWORD | Senha do banco mostrada em Connect |

Se escolheu outro nome de banco, ajuste DB_NAME no render.yaml antes da publicação. O aplicativo usa a porta 5432 e verifica o certificado TLS do servidor.

## 3. Colocar o projeto no ar

1. Entre no [Render](https://dashboard.render.com/) e escolha **New → Blueprint**. Conecte o GitHub e autorize acesso ao repositório morada-lab04.
2. Selecione esse repositório. Use o arquivo render.yaml da raiz. Informe um nome para o Blueprint e preencha DB_HOST, DB_USER e DB_PASSWORD.
3. Confira que aparece um único serviço web Docker no plano **Free**. O banco já está no Neon. Se aparecer uma cobrança, revise a seleção antes de confirmar.
4. Clique em **Deploy Blueprint** ou **Apply** e acompanhe **Logs**. Espere o status **Live**. Copie a URL real do serviço, que termina em .onrender.com, e abra /login.
5. Em **Environment** do serviço, consulte individualmente os valores gerados pelo Render. O login admin usa SENHA_ADMIN, atendente usa SENHA_ATENDENTE, ana usa SENHA_ANA e bruno usa SENHA_BRUNO. Copie só o valor da senha. Guarde-o em um gerenciador de senhas antes da aula.
6. O Flyway grava as contas na primeira inicialização. Para trocar a senha depois, entre como admin e edite o usuário no sistema. Mudar a variável após a primeira execução não altera o cadastro.

## 4. Conferir antes da apresentação

- Abra /login pelo celular com Wi-Fi desligado. Entre como admin e confira os 12 imóveis de exemplo. O sistema começa com dois clientes fictícios e quatro contas. Os cadastros do H2 do seu computador ficam separados.
- Cadastre um cliente fictício, saia e entre novamente. Consulte o cadastro salvo.
- Entre como ana, crie uma locação e anote o imóvel e as datas. Como bruno, tente reservar o mesmo período. O sistema deve informar conflito. Volte ao admin e confira as locações.
- Atualize a página de imóveis com F5 e verifique se a tela é carregada. Faça um novo login se necessário. As credenciais ficam em memória.
- Abra o sistema alguns minutos antes da aula. O [Render gratuito](https://render.com/docs/free) suspende o serviço com 15 minutos de inatividade e pode demorar a acordar. Mantenha a versão local como reserva. Para operação contínua com clientes reais, avalie um serviço sempre ativo, backups com restauração testada, monitoramento e controle de tentativas de login. Use dados fictícios neste laboratório.

## 5. Opcional • usar um endereço da Vercel

Faça esta etapa apenas depois de testar o link do Render.

1. Em [Vercel](https://vercel.com/new), importe o mesmo repositório. Defina **Root Directory** como **frontend** e selecione Vite.
2. Em **Environment Variables**, crie **API_ORIGIN** com a URL HTTPS real do Render, sem /login nem /api. Esta é a única variável necessária na Vercel. As senhas ficam no Render.
3. Clique em **Deploy** e copie o domínio estável de produção da Vercel com https:// e sem barra final.
4. No Render, abra o serviço → **Environment** e adicione **ORIGEM_FRONTEND** com esse endereço da Vercel. Salve e espere o serviço ficar Live novamente.
5. Teste login e gravação de um cadastro pelo endereço da Vercel. O arquivo frontend/vercel.ts encaminha /api ao Render e mantém as rotas do React. Se mudar a URL do Render, atualize API_ORIGIN e faça novo deploy na Vercel.

## Se algo falhar

- **Build failed** • confirme que o Dockerfile e o render.yaml estão na raiz e que as duas pastas chegaram completas ao GitHub.
- **Erro de banco nos logs** • confira o host direto, nome do banco, usuário e senha no Neon. Confirme que o banco está disponível e os limites do plano não foram atingidos.
- **401** • use a conta e a senha da versão online. A senha do PostgreSQL é exclusiva da conexão com o banco.
- **403 ao salvar pela Vercel** • confira o perfil e se ORIGEM_FRONTEND coincide exatamente com o domínio aberto, sem caminho nem barra final.
- **409 ao reservar** • escolha outras datas ou um imóvel disponível.

// lib/content/pt.ts — textos largos en portugués de Brasil: privacidad, términos, metodología y guías.
// Es la traducción de es.ts. Si hay alguna diferencia, vale la versión en español (ver legal.referenceNote).
import type { SiteContent } from "./types";

export const pt: SiteContent = {
  updated: "2026-12-15",

  privacy: {
    title: "Aviso de privacidade",
    intro:
      "Uma conversa é das coisas mais pessoais que existem. Aqui contamos, sem letras miúdas, o que acontece com a sua quando ela é analisada no Pattern Labs AI.",
    sections: [
      {
        h: "Resumindo",
        list: [
          "Seu arquivo é lido no seu celular ou computador. Ele não é enviado inteiro para os nossos servidores.",
          "Para a IA vai apenas uma amostra da conversa, com os nomes de quem participa trocados por “Pessoa A” e “Pessoa B” e com telefones, e-mails e links ocultados. Apelidos ou nomes de outras pessoas citadas na conversa podem permanecer.",
          "Não guardamos sua conversa nem seu relatório nos nossos servidores.",
          "Não vendemos dados nem usamos cookies de publicidade.",
          "Você pode apagar o que fica no seu dispositivo quando quiser, com um botão.",
        ],
      },
      {
        h: "Quem é o responsável",
        p: [
          "O responsável pelo tratamento dos seus dados pessoais é {legalName}{legalAddress}. Para qualquer assunto de privacidade, escreva para {email}.",
        ],
      },
      {
        h: "Quais dados tratamos",
        list: [
          "Seu arquivo de conversa: é lido pelo seu navegador para contar mensagens, horários e os demais números. O arquivo completo não sai do seu dispositivo.",
          "A amostra para a IA: trechos da conversa (até cerca de 22 mil caracteres na versão grátis e 140 mil na Pro) com nomes genéricos no lugar dos nomes reais, mais os números já calculados. Como as conversas são íntimas, essa amostra pode incluir dados sensíveis, por exemplo sobre saúde, crenças ou vida sexual. Só tratamos essa amostra com o seu consentimento expresso, que você dá ao marcar a caixa antes de escolher seu arquivo.",
          "Suas perguntas para a IA: o texto que você escreve, com os nomes dos participantes trocados por nomes genéricos.",
          "Dados de pagamento: quem recebe e processa é a Stripe. Nós não vemos nem guardamos seu cartão; recebemos a confirmação do pagamento, o valor, o país e o e-mail que você informou ao pagar.",
          "Uma impressão digital da sua conversa: quando você paga, guardamos junto à sua compra na Stripe um código irreversível calculado a partir do início da amostra. Ele serve para vincular sua compra a essa conversa e não permite reconstruir nenhuma mensagem.",
          "Dados técnicos: seu endereço IP (para mostrar preços na sua moeda e conter abusos), o tipo de dispositivo e de onde você chegou ao site (por exemplo, de um link do TikTok).",
        ],
      },
      {
        h: "Para que usamos",
        p: ["Finalidades necessárias para prestar o serviço:"],
        list: [
          "Calcular seus números e escrever seu Wrapped e seu relatório.",
          "Cobrar o relatório Pro e conferir se sua compra é válida.",
          "Responder a suas perguntas, solicitações e reembolsos.",
          "Prevenir fraude e abuso do serviço.",
        ],
        after: [
          "Finalidades que não são necessárias e que você pode recusar: medir de forma agregada como o site é usado para melhorá-lo, e escrever para o e-mail com que você comprou para avisar sobre novidades do produto. Se você não quiser alguma das duas, escreva para {email} e deixamos de fazer. Recusar não afeta seu serviço.",
        ],
      },
      {
        h: "Quem mais participa",
        p: ["Para funcionar, usamos provedores que tratam dados em nosso nome e sob contrato:"],
        list: [
          "OpenAI (Estados Unidos): recebe a amostra com apelidos genéricos para escrever o texto. Não usa esses dados para treinar seus modelos e pode conservá-los por até 30 dias para detectar abusos.",
          "Stripe: processa os pagamentos e pode tratar dados nos Estados Unidos e em outros países. Também trata dados por conta própria para prevenir fraude, conforme sua própria política de privacidade.",
          "Vercel (Estados Unidos): hospeda o site e nos fornece estatísticas de visitas sem cookies.",
        ],
        after: [
          "Isso significa que seus dados podem ser tratados fora do seu país. Com esses provedores temos acordos de tratamento de dados que incluem as garantias exigidas por lei. Não compartilhamos seus dados com mais ninguém, a menos que uma autoridade competente determine.",
        ],
      },
      {
        h: "Por quanto tempo guardamos",
        list: [
          "Nos nossos servidores: a amostra e o relatório são processados na hora e não ficam guardados. Os registros técnicos têm contagens, nunca o conteúdo da conversa.",
          "No seu dispositivo: sua conversa e seu resultado ficam guardados no navegador, para você não precisar enviar de novo. São apagados quando você abre o site depois de 7 dias, ou antes com “Apagar meus dados deste dispositivo”.",
          "Na Stripe: os dados da sua compra são conservados pelo tempo exigido pelas leis fiscais e de prevenção a fraudes.",
        ],
      },
      {
        h: "Cookies e armazenamento local",
        p: [
          "Não usamos cookies de publicidade nem de rastreamento entre sites. As estatísticas de visitas funcionam sem cookies. Usamos, sim, o armazenamento do seu navegador para coisas que você pede: lembrar sua análise por 7 dias, lembrar sua compra e saber de qual campanha você chegou durante aquela visita.",
        ],
      },
      {
        h: "Seus direitos",
        p: [
          "Você pode pedir acesso aos seus dados, pedir que sejam corrigidos, apagados ou que deixemos de usá-los, e retirar seu consentimento a qualquer momento. Escreva para {email} dizendo o que você precisa e com qual e-mail comprou, se tiver comprado. Respondemos em no máximo 20 dias úteis, sem custo.",
          "No México você também pode recorrer à autoridade de proteção de dados, hoje a Secretaría Anticorrupción y Buen Gobierno (Secretaria Anticorrupção e Bom Governo do México). Se você mora na União Europeia, tem ainda direito à portabilidade e a apresentar reclamação à sua autoridade de controle; na Espanha, é a Agencia Española de Protección de Datos (a agência espanhola de proteção de dados).",
        ],
      },
      {
        h: "Se alguém analisou uma conversa em que você aparece",
        p: [
          "Quem envia uma conversa participa dela, mas a conversa também é sua. Por isso trocamos os nomes por nomes genéricos antes de a amostra sair do dispositivo, não guardamos a conversa e proibimos o uso do serviço para vigiar ou expor outra pessoa. Se você acredita que alguém usou o serviço para prejudicar você, escreva para {email} e vamos analisar.",
        ],
      },
      {
        h: "Menores de idade",
        p: ["O serviço é apenas para pessoas com 18 anos ou mais. Não tratamos conscientemente dados de menores."],
      },
      {
        h: "Mudanças neste aviso",
        p: ["Se mudarmos algo importante, vamos publicar aqui com a data. Se a mudança afetar a forma como usamos seus dados sensíveis, pediremos seu consentimento de novo."],
      },
    ],
  },

  terms: {
    title: "Termos e condições",
    intro: "As regras para usar o Pattern Labs AI, em linguagem clara.",
    sections: [
      {
        h: "O que é e o que não é",
        p: [
          "O Pattern Labs AI analisa uma conversa exportada do WhatsApp e mostra números e uma leitura escrita por IA. É oferecido por {legalName}{legalAddress}. Contato: {email}.",
          "É uma ferramenta de autoconhecimento e entretenimento. Não é terapia, diagnóstico, aconselhamento psicológico ou jurídico, nem prova de nada. Uma conversa não é a relação inteira, e a IA pode errar. Não tome decisões importantes só com base neste relatório.",
        ],
      },
      {
        h: "Quem pode usar",
        list: [
          "Você deve ter 18 anos ou mais.",
          "Você só pode analisar conversas das quais participa.",
          "Você não pode usar o serviço para vigiar, assediar, ameaçar, extorquir ou expor outra pessoa, nem para publicar mensagens de outras pessoas sem permissão.",
          "Você não pode usar programas automáticos para abusar da análise grátis nem tentar burlar o pagamento.",
        ],
      },
      {
        h: "Preço e pagamento",
        list: [
          "O Wrapped grátis não custa nada e não pede cadastro.",
          "O relatório Pro é um pagamento único por conversa. Não é assinatura e não há cobranças recorrentes.",
          "O preço que você vê antes de pagar é o total, na moeda exibida. O pagamento é processado pela Stripe.",
          "Cada compra cobre o número de conversas e de perguntas para a IA indicado no plano. O plano com Coach permite perguntar durante 7 dias, com um limite razoável de uso por dia.",
          "O relatório é entregue na tela assim que o pagamento é confirmado.",
        ],
      },
      {
        h: "Reembolsos",
        p: [
          "Se o relatório não servir para você, escreva para {email} em até 14 dias após a compra e devolvemos seu dinheiro pelo mesmo meio de pagamento. Se, por uma falha nossa, você não receber seu relatório, nós corrigimos ou reembolsamos. Esses compromissos se somam aos direitos que a lei do seu país garante a você como consumidor; não os substituem.",
        ],
      },
      {
        h: "Seu conteúdo",
        p: [
          "A conversa é sua e das pessoas que participam dela. Você nos autoriza a processar a amostra com apelidos genéricos apenas para gerar sua análise. Os detalhes estão no Aviso de privacidade.",
          "Os cards para compartilhar levam iniciais e números. O que você publicar com eles é de sua responsabilidade.",
        ],
      },
      {
        h: "Disponibilidade e responsabilidade",
        p: [
          "Fazemos o possível para que o serviço funcione sempre, mas ele pode falhar ou mudar. Se uma falha nossa impedir você de receber algo que pagou, você tem direito a que isso seja reposto ou ao reembolso. Fora isso, e até onde a lei permite, não respondemos por decisões que você tome a partir da análise. Nada disso limita os direitos irrenunciáveis que você tem como consumidor.",
        ],
      },
      {
        h: "Lei aplicável",
        p: [
          "Estes termos são regidos pelas leis do México. Se você é consumidor, mantém a proteção das leis do seu país de residência e pode recorrer às autoridades e aos tribunais desse país. No México, a autoridade de defesa do consumidor é a Profeco.",
        ],
      },
      {
        h: "Mudanças",
        p: ["Podemos atualizar estes termos. A versão vigente é a que está publicada aqui, com a data. As mudanças não afetam compras já feitas."],
      },
    ],
  },

  method: {
    title: "Como calculamos cada número",
    intro:
      "Os números do seu Wrapped não são inventados pela IA: são contados por código, no seu navegador, a partir do seu arquivo. Veja como.",
    sections: [
      {
        h: "O que o motor lê",
        p: [
          "Seu arquivo traz uma linha por mensagem com data, hora, quem enviou e o texto. O motor reconhece os formatos de iPhone e Android, relógios de 12 e 24 horas e datas na ordem dia-mês ou mês-dia. Os avisos do sistema (por exemplo, o de criptografia) não contam como mensagens.",
          "Se sua conversa tem mensagens deste ano, seu Wrapped cobre só este ano. Se não, cobre o histórico inteiro.",
        ],
      },
      {
        h: "Mensagens e palavras",
        list: [
          "Uma mensagem é qualquer coisa que alguém enviou: texto, foto, áudio ou figurinha. Cada uma conta como uma.",
          "Quem manda mais mensagem: mensagens de cada pessoa divididas pelo total.",
          "Palavras por mensagem: média nas mensagens de texto de cada pessoa.",
        ],
      },
      {
        h: "Conversas, iniciativa e respostas",
        list: [
          "Uma conversa nova começa com a primeira mensagem depois de 6 horas de silêncio. Quem manda essa mensagem é quem começou.",
          "Tempo de resposta: quanto uma pessoa demora para responder depois que a outra escreveu. Usamos a mediana, não a média, para que uma única resposta demorada não distorça o resultado. Não contamos silêncios de mais de 6 horas.",
          "Pergunta sem resposta: uma mensagem com ponto de interrogação que ninguém respondeu em 6 horas.",
          "Insistir: voltar a escrever depois de 20 minutos sem receber resposta.",
        ],
      },
      {
        h: "Sequências, silêncios e horários",
        list: [
          "Sequência: dias seguidos com pelo menos uma mensagem de qualquer pessoa.",
          "Silêncio: dias seguidos sem nenhuma mensagem.",
          "Horário de pico: a hora do dia com mais mensagens, segundo o relógio do celular que exportou a conversa.",
        ],
      },
      {
        h: "Carinho, risadas e emojis",
        list: [
          "Carinho: mensagens com “te amo”, “amo você”, “te adoro” e variações.",
          "Risadas: mensagens com kkkk, haha, rsrs ou emojis de risada.",
          "Emojis: cada emoji é contado separadamente.",
        ],
      },
      {
        h: "Pattern Score",
        p: [
          "É uma nota de 0 a 100 para a comunicação naquela conversa. Mede o que acontece na conversa, não quanto vale a relação. Combina cinco partes:",
        ],
        list: [
          "Reciprocidade (35%): o quanto é equilibrado quem escreve, quem começa e quem responde.",
          "Afeto (20%): carinho, risadas e cumprimentos dos dois lados.",
          "Atenção (20%): quão rápido vocês se respondem e quanto perguntam um ao outro.",
          "Constância (15%): quantos dias vocês se falam e quantos silêncios longos existem.",
          "Tendência (10%): se o ritmo está subindo ou caindo.",
        ],
        after: ["A IA pode ajustar a nota em alguns poucos pontos conforme o que lê na amostra. Ela nunca decide a nota sozinha."],
      },
      {
        h: "Quem investe mais",
        p: [
          "Índice de 0 a 100 que compara seis comportamentos: quem começa, quem responde mais rápido, quem escreve mais, quem pergunta mais, quem demonstra mais carinho e quem insiste. Mede o que cada pessoa faz na conversa, não o que sente.",
        ],
      },
      {
        h: "Arquétipo",
        p: [
          "O arquétipo sai de regras aplicadas aos seus números. Primeiro olhamos as dinâmicas mais marcantes (por exemplo, se quase sempre é a mesma pessoa que começa ou se o ritmo caiu muito) e depois o tom geral (risadas, carinho, horários). São rótulos para conversar, não categorias clínicas.",
        ],
      },
      {
        h: "O que a IA faz",
        p: [
          "A IA recebe seus números já calculados e uma amostra da conversa com apelidos genéricos no lugar dos nomes dos participantes, distribuída ao longo de todo o histórico. Com isso, ela escreve os padrões, os pontos fortes, os riscos e as recomendações. Cada citação que aparece como evidência é conferida com a amostra: se a frase não está exatamente assim na conversa, ela não é mostrada.",
          "Em conversas muito longas, a IA não lê todas as mensagens. No seu relatório dizemos qual porcentagem ela leu. Já os números saem da conversa inteira.",
        ],
      },
      {
        h: "Limites",
        list: [
          "Uma conversa não inclui ligações, o que vocês dizem pessoalmente nem outras conversas.",
          "Sarcasmo, piadas internas e áudios podem confundir a IA.",
          "Se a conversa tem sinais de violência ou de alguém passando por um momento muito difícil, tiramos as brincadeiras e a nota e mostramos linhas de ajuda do seu país.",
        ],
      },
    ],
  },

  guidesTitle: "Guias",
  guidesIntro: "Respostas curtas para o que mais nos perguntam.",
  guides: [
    {
      slug: "como-exportar-chat-whatsapp",
      title: "Como exportar conversa do WhatsApp no iPhone e no Android",
      description: "Passo a passo para exportar sua conversa do WhatsApp em um arquivo, no iPhone e no Android, sem fotos nem áudios.",
      intro: "Exportar uma conversa leva menos de um minuto e não avisa ninguém. Veja como fazer em cada celular.",
      sections: [
        {
          h: "No iPhone",
          steps: [
            "Abra a conversa e toque no nome da pessoa ou do grupo, lá em cima.",
            "Role até o final e toque em “Exportar conversa”.",
            "Escolha “Sem mídia”. Assim o arquivo fica leve e traz só as mensagens.",
            "Toque em “Salvar em Arquivos”. O WhatsApp entrega um arquivo .zip.",
          ],
        },
        {
          h: "No Android",
          steps: [
            "Abra a conversa e toque nos três pontos no canto superior direito.",
            "Toque em “Mais” e depois em “Exportar conversa”.",
            "Escolha “Sem mídia”.",
            "Salve no Drive ou nos seus arquivos. O WhatsApp entrega um arquivo .txt.",
          ],
        },
        {
          h: "Perguntas comuns",
          list: [
            "A outra pessoa fica sabendo? Não. O WhatsApp não manda nenhum aviso quando você exporta.",
            "Alguma coisa é apagada? Não. Exportar só cria uma cópia; sua conversa continua igual.",
            "Por que sem mídia? Porque, com fotos e vídeos, o arquivo pode pesar centenas de megas, e para analisar a conversa só as mensagens são necessárias.",
          ],
        },
      ],
    },
    {
      slug: "quien-escribe-mas-whatsapp",
      title: "Como saber quem manda mais mensagem no WhatsApp",
      description: "O WhatsApp não mostra quem manda mais mensagem em uma conversa. Veja como descobrir em segundos, com a porcentagem exata.",
      intro: "O WhatsApp não traz essa estatística, mas sua conversa exportada tem tudo o que é preciso para calcular.",
      sections: [
        {
          h: "O jeito rápido",
          steps: [
            "Exporte a conversa sem mídia pelo WhatsApp.",
            "Envie para o Pattern Labs AI. Ela é lida no seu celular.",
            "Em segundos você vê a porcentagem de mensagens de cada pessoa, quantas palavras cada uma escreve por mensagem e quem começa mais conversas.",
          ],
        },
        {
          h: "O que o número significa",
          p: [
            "Alguém escrever mais não quer dizer que se importe mais. Tem gente que manda dez mensagens curtas onde outra manda uma longa. Por isso vale olhar também quem começa as conversas e quanto tempo cada pessoa leva para responder: juntas, essas três coisas contam a história muito melhor.",
          ],
        },
      ],
    },
    {
      slug: "wrapped-de-whatsapp",
      title: "Como fazer sua retrospectiva do WhatsApp (Wrapped)",
      description: "Monte a retrospectiva do ano da sua conversa do WhatsApp: mensagens, horários, sequências, emojis e o arquétipo da sua relação.",
      intro: "Sua música tem a retrospectiva do ano. Sua conversa também pode ter.",
      sections: [
        {
          h: "O que vem em um Wrapped de conversa",
          list: [
            "Quantas mensagens vocês trocaram este ano e quem escreveu mais.",
            "O horário de pico, a maior sequência e o emoji de vocês.",
            "Quantas vezes vocês disseram “te amo” e quem disse primeiro.",
            "O arquétipo da conversa e uma nota de 0 a 100.",
          ],
        },
        {
          h: "Como fazer",
          steps: [
            "Exporte a conversa sem mídia pelo WhatsApp.",
            "Escolha o arquivo no Pattern Labs AI. Não precisa de cadastro.",
            "Passe os slides como stories e compartilhe o card de que você mais gostar. Os cards levam iniciais e números, nunca mensagens.",
          ],
        },
        {
          h: "Para casais, amizades e grupos",
          p: [
            "Cada tipo de conversa tem seu próprio Wrapped. Com seu amor, você vê quem procura quem; com sua melhor amiga, quem ri mais; no grupo da família tem prêmio para todo mundo, do motor do grupo ao fantasma.",
          ],
        },
      ],
    },
  ],
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { track, identifyLead, metaContext } from '../services/analytics';

// Landing page do workshop de churrasco (lisbonbbq.pt/workshop), em PT e EN.
// O idioma vem do botão PT/EN do cabeçalho. O inglês não é tradução palavra a
// palavra: mantém o tom de camaradagem, mas com expressões naturais em inglês.
//
// Preços: têm de ficar iguais a PRICES em api/workshop-waitlist.ts, que é quem
// decide o preço de facto. A variante vem do link do anúncio (?v=b) para o teste
// de preço; sem parâmetro é a variante "a".
// Giftbox: tem de ficar igual a GIFT_PRICE_CENTS em api/workshop-waitlist.ts.
const GIFT_PRICE = 110;
const GIFT_IMG = '/images/workshop/giftbox.webp';

export const WORKSHOP_PRICES: Record<string, { public: number; invite: number }> = {
  a: { public: 110, invite: 90 },
  b: { public: 95, invite: 80 },
};

type Lang = 'pt' | 'en';

const IMG = '/images/workshop';

// Opções dos campos de escolha. O `value` (em PT) é o que segue para a API e para
// o PostHog, nas duas línguas, para os dados ficarem comparáveis; o `en` é só o
// que a pessoa vê.
const SLOTS = [
  { value: 'Sábado', pt: 'Sábado', en: 'Saturday' },
  { value: 'Domingo', pt: 'Domingo', en: 'Sunday' },
  { value: 'Tanto faz', pt: 'Tanto faz', en: 'Any day works' },
];
const LEVELS = [
  { value: 'Nunca', pt: 'Nunca', en: 'Never' },
  { value: 'Às vezes', pt: 'Às vezes', en: 'Sometimes' },
  { value: 'Sou o grelhador da família', pt: 'Sou o grelhador da família', en: "I'm the family grill master" },
];
const MOTIVES = [
  { value: 'Aprender a grelhar', pt: 'Aprender a grelhar', en: 'Learning to grill' },
  { value: 'A malta e a mesa', pt: 'A malta e a mesa', en: 'The crowd and the table' },
  { value: 'As duas', pt: 'As duas', en: 'Both' },
];
const SOURCES = [
  { value: 'instagram', pt: 'Instagram', en: 'Instagram' },
  { value: 'amigos', pt: 'Amigos ou família', en: 'Friends or family' },
  { value: 'evento', pt: 'Já fui a um churrasco Lisbon BBQ', en: "I've been to a Lisbon BBQ event" },
  { value: 'google', pt: 'Google', en: 'Google' },
  { value: 'outro', pt: 'Outro', en: 'Other' },
];

const COPY = {
  pt: {
    heroBadge: 'Workshop de churrasco · Lisboa',
    heroAlt: 'Quatro homens à volta de uma grelha a carvão ao fim da tarde, com um pitmaster a explicar',
    h1: 'Nunca mais erres o ponto da carne.',
    h1Lines: ['Nunca mais', 'erres o', 'ponto da', 'carne.'],
    heroP: 'Três horas à volta da grelha, com um pitmaster ao teu lado. No fim, sentas-te à mesa longa a comer o que grelhaste com a malta.',
    ctaNotify: 'Avisem-me das próximas datas',
    ctaGift: (p: string) => `Oferecer workshop · ${p}`,
    ctaNotifyNote: 'Entrar na lista é grátis. Recebes acesso às novas datas com 48 horas de prioridade.',
    nextEyebrow: 'Próxima sessão',
    nextTba: 'Próxima sessão por anunciar',
    nextTbaNote: 'Quem está na lista de espera sabe primeiro e tem 48 horas de prioridade.',
    nextLeft: (n: number) => (n === 1 ? '1 lugar disponível' : `${n} lugares disponíveis`),
    voucherEyebrow: 'Para oferecer',
    voucherH2: 'Oferece um workshop',
    voucherLine: (p: string) => `Voucher digital para 1 pessoa · ${p}`,
    voucherP: 'Recebes por email após o pagamento, pronto a imprimir ou reencaminhar. Válido durante 12 meses. Quem recebe escolhe a data.',
    voucherInclH: 'Está incluído',
    voucherIncl: ['Workshop prático de 3 horas em Lisboa', 'Refeição à mesa longa', 'Avental Lisbon BBQ'],
    voucherFormH: 'Personaliza o teu voucher',
    voucherHave: 'Já tens um voucher? Usa o código quando reservares a data.',
    pastEyebrow: 'Edições anteriores',
    pastH2: 'Já esgotaram',
    pastP: 'As últimas tardes encheram. Entra na lista para não ficares de fora da próxima.',
    doneListTitle: 'Estás na lista.',
    doneList: 'Quando abrirmos novas datas, recebes um email com 48 horas de prioridade.',
    extraH: 'Ajuda-nos a preparar a tarde (opcional)',
    extraP: 'Três perguntas rápidas. Podes saltar.',
    extraSave: 'Enviar respostas',
    extraSkip: 'Saltar',
    extraThanks: 'Obrigado. Ficou registado.',
    lNameOpt: 'Nome (opcional)',
    lPhoneOpt: 'Telemóvel (opcional)',
    errPhone: 'O telemóvel parece incompleto. Confirma o número ou deixa o campo vazio.',
    qSlotOpt: 'Que horário te dá mais jeito? (opcional)',
    chips: ['Refeição incluída', 'Ao vivo em Lisboa'],
    limited: 'Vagas limitadas',
    inviteTitle: (n: string) => `${n} guardou-te um lugar.`,
    inviteBody: (inv: number, pub: number) => `Com este convite pagas ${inv}€ em vez de ${pub}€, e ficam na mesma estação de grelha.`,
    cta: 'Avisem-me das próximas datas',
    ctaNote: 'Entrar na lista é grátis.',
    meetEyebrow: 'O workshop',
    meetH2: 'Conhece o workshop',
    stats: [
      ['3 horas', 'ao vivo, em Lisboa'],
      ['Pitmasters', 'da Lisbon BBQ, com anos de brasa e centenas de eventos'],
      ['Mãos na pinça', 'cada técnica é logo posta em prática'],
      ['Grupo pequeno', 'para acompanhamento personalizado'],
    ],
    beerH2: 'Aprender, com cerveja na mão',
    beerP: 'À volta do fogo há sempre trabalho para dividir. Alguém segura a pinça, alguém corta, alguém tem uma opinião sobre o sal. Não há jogos para quebrar o gelo nem rodas de apresentações. Há uma grelha, uma tarefa e uma cerveja. A conversa vem sozinha e acaba, como os bons churrascos, à mesa longa.',
    beerTag: 'Fogo, mesa comprida, telemóvel no bolso.',
    beerAlt: 'Dois homens à grelha: um deita sal grosso na carne, o outro aponta e dá palpite com uma cerveja na mão',
    learnEyebrow: 'O que vais dominar',
    learnH2: 'Oito coisas que deixas de errar',
    learnP: 'Carvão vegetal, brasa e os cortes que se comem em Portugal. Nada de smoker nem molho barbecue.',
    learn: [
      { t: 'O grelhador', d: 'O que faz um bom grelhador e que utensílios valem o dinheiro. Como preparar a grelha antes de acender as brasas.' },
      { t: 'Cuidar do lume', d: 'Acender o carvão à primeira, montar zona quente e zona fria e como manter a brasa viva até à última peça.' },
      { t: 'Escolher as melhores carnes', d: 'Picanha, maminha, fraldinha. Como identificar cada peça, saber o que escolher no talho e cortar no sentido certo.' },
      { t: 'Tempero', d: 'Sal grosso, flor de sal ou marinada? Sabes o que pôr em cada carne e em que momento.' },
      { t: 'Reação de Maillard', d: 'Percebes porque é que a carne ganha crosta e como a consegues sem passar o interior. É a diferença entre grelhar e cozer na grelha.' },
      { t: 'O ponto', d: 'Acertar no ponto sem abrir a carne para espreitar. Como fazer a carne suculenta por dentro e com textura por fora.' },
      { t: 'Descanso e corte', d: 'Deixas a carne descansar o tempo certo e cortas à mesa, para servir quente.' },
      { t: 'Empratar', d: 'Como servir a carne, acertos e temperos finais.' },
    ],
    flowEyebrow: 'Como corre a tarde',
    flowH2: 'Do carvão à mesa',
    steps: [
      { t: 'Chegada', d: 'Avental vestido, luvas calçadas, bebida na mão. Trabalho em equipa de dois.' },
      { t: 'O fogo', d: 'Acendes o carvão e aprendes a ler a brasa.' },
      { t: 'Os cortes', d: 'Faca na mão: picanha, maminha, fraldinha, entremeada e linguiça.' },
      { t: 'A grelha', d: 'Grelhas tu, ao lado do teu camarada. O pitmaster acompanha e orienta.' },
      { t: 'A mesa longa', d: 'Sentamo-nos todos a comer o que grelhámos, com cerveja gelada e acompanhamentos.' },
    ],
    tableAlt: 'Um prato a passar de mão em mão numa mesa longa',
    inclEyebrow: 'O que está incluído',
    inclH2: 'Tudo. Só trazes a fome.',
    included: ['Toda a carne e os acompanhamentos', 'Refeição completa à mesa longa', 'Bebidas: cerveja ou vinho da casa', 'Avental e receita para levar para casa', '1 pitmaster que ensina e acompanha'],
    priceLabel: 'Workshop · por pessoa',
    priceLabelInvite: 'Workshop · com convite',
    money: (n: number) => `${n} €`,
    insteadOf: (n: number) => `em vez de ${n} euros`,
    vat: 'IVA incluído',
    priceNote: '3 horas de workshop prático, com a refeição completa no fim.',
    pmEyebrow: 'Os pitmasters',
    pmH2: 'Quem puxa pela tarde',
    pmP: 'Cada turma tem um destes pitmasters ao lado, do primeiro carvão ao último corte.',
    pmAlt: (n: string) => `${n}, pitmaster da Lisbon BBQ`,
    pitmasters: [
      { n: 'David', img: 'david-400.webp', bio: 'Aficionado tornado especialista. Os seus workshops são encontros de amigos que ainda não se conheciam.', q: '«Oiçam esta chiadeira maravilhosa!»', lang: undefined as string | undefined },
      { n: 'Santiago', img: 'santiago-400.webp', bio: 'Há mais de 5 anos que leva os sabores do seu país a eventos privados, como private chef. Especialista nos cortes e na parrilla argentina.', q: '«Che, a Cristiano le encantaría este chimichurri»', lang: 'es-AR' as string | undefined },
    ],
    faqH2: 'Perguntas frequentes',
    faqs: [
      { q: 'Nunca grelhei, posso ir?', a: 'Podes. Começamos com o carvão apagado e explicamos tudo desde aí. Quem já grelha vai afinar a brasa e o ponto.' },
      { q: 'Posso ir sozinho?', a: 'Deves. A tarde foi pensada para quem chega sem conhecer ninguém: o trabalho na grelha é dividido e a mesa é uma só.' },
      { q: 'Tenho de falar com toda a gente?', a: 'Não. Ninguém te põe a apresentar-te em voz alta. A conversa nasce do que estás a fazer.' },
      { q: 'Há opção sem carne?', a: 'Este workshop é de carne. Se tiveres alguma restrição alimentar, avisa-nos por email para pitmasters@lisbonbbq.pt.' },
      { q: 'E se chover?', a: 'O espaço tem cobertura, por isso o workshop acontece na mesma.' },
      { q: 'Posso oferecer?', a: 'Sim. O voucher digital custa 110 €, chega por email logo após o pagamento e é válido durante 12 meses. Quem recebe escolhe a data.' },
      { q: 'Política de cancelamento', a: 'Se não puderes vir, o teu lugar é transferível para outra pessoa ou para outra data.' },
    ],
    calEyebrow: 'Calendário',
    calNext: 'Próximo workshop',
    calTba: 'Por anunciar',
    soldOut: 'Esgotado',
    calMeta: '3 horas',
    recent: [
      { d: '20 setembro', s: 'Churrasco tradicional português' },
      { d: '19 setembro', s: 'Churrasco estilo brasileiro' },
      { d: '6 setembro', s: 'Churrasco estilo argentino' },
      { d: '5 setembro', s: 'Churrasco tradicional português' },
    ],
    formEyebrow: 'Lista de espera',
    formH2: 'Avisem-me das próximas datas',
    formP: 'Só precisamos do teu email. Quando abrirmos novas datas, quem está na lista sabe primeiro e tem 48 horas de prioridade. Não pagas nada agora.',
    doneTitle: (n: string) => `Está feito, ${n}.`,
    doneDup: 'Este email já estava na lista. O teu lugar continua guardado e avisamos-te antes de abrirmos ao público.',
    inviteBoxTitle: 'Tens um convite para oferecer.',
    inviteBoxText: (inv: number, pub: number) => `Quem se inscrever com o teu link fica na tua estação de grelha, e os dois pagam ${inv}€ em vez de ${pub}€.`,
    inviteBoxMore: (inv: number) => `Vale para quantos camaradas quiseres. Cada um paga ${inv}€, e tu também.`,
    shareLabel: 'Partilha o teu convite',
    shareText: (inv: number, pub: number) => `Bora aprender a fazer churrasco? Com este link, temos um desconto de ${pub - inv}€ cada.`,
    shareMore: 'Sabe mais ->',
    shareSubject: 'Workshop de churrasco Lisbon BBQ',
    shareCopy: 'Copiar link',
    shareCopied: 'Link copiado.',
    shareIgHint: 'Link copiado. Cola-o numa mensagem ou story no Instagram.',
    lName: 'Nome',
    phName: 'Nome e apelido',
    lEmail: 'Email',
    lPhone: 'Telemóvel',
    qSlot: 'Que horário te dá mais jeito?',
    qExp: 'Já grelhas?',
    qMotive: 'O que te traz mais?',
    qSource: 'Como soubeste de nós?',
    pickOne: 'Escolhe uma opção',
    consentBefore: 'Autorizo a Lisbon BBQ a guardar estes dados para me contactar sobre o workshop de churrasco da Lisbon BBQ, de acordo com o RGPD. Posso pedir para os apagar a qualquer momento em ',
    consentMid: '. Lê a ',
    consentLink: 'política de privacidade',
    consentAfter: '.',
    submit: 'Avisem-me das próximas datas',
    sending: 'A guardar…',
    formNote: 'Entrar na lista não garante lugar nem data. Quando as datas abrirem, quem está na lista é avisado primeiro.',
    errMissing: (list: string) => `Falta preencher: ${list}.`,
    errConsent: 'Para guardarmos o teu pedido, precisamos da tua autorização (caixa acima).',
    errSend: 'Não conseguimos guardar o teu pedido. Tenta outra vez daqui a pouco ou escreve-nos para pitmasters@lisbonbbq.pt.',
    fName: 'nome',
    fEmail: 'um email válido',
    fPhone: 'telemóvel',
    fSlot: 'horário',
    fExp: 'experiência a grelhar',
    fMotive: 'o que te traz',
    ctaBook: 'Reservar lugar',
    bookEyebrow: 'Datas e reserva',
    bookH2: 'Escolhe a data',
    bookP: 'Reservas o lugar aqui e pagas no momento. Recebes a confirmação por email e a morada exata uns dias antes.',
    spotsLeft: (n: number) => (n === 1 ? 'Resta 1 vaga' : `Restam ${n} vagas`),
    qDate: 'Data',
    qQty: 'Quantos lugares?',
    perPerson: 'por pessoa',
    total: 'Total',
    inviteApplied: 'Preço de convite aplicado.',
    bookConsentBefore: 'Aceito que a Lisbon BBQ use estes dados para gerir a minha reserva, de acordo com o RGPD e a ',
    bookConsentAfter: '.',
    pay: (v: string) => `Pagar ${v}`,
    bookCta: 'Reservar vaga',
    paying: 'A abrir o pagamento…',
    payTitle: 'Pagamento',
    payExpress: 'ou paga com',
    payNow: (v: string) => `Pagar ${v}`,
    payProcessing: 'A processar…',
    payChange: 'Alterar dados',
    payNoteInline: 'Pagamento seguro processado pela Stripe. Não guardamos os dados do teu cartão.',
    payNote: 'O pagamento é feito na página segura da Stripe. Se não puderes vir, o lugar é transferível para outra pessoa ou outra data.',
    errBookConsent: 'Para reservar, precisamos que aceites a caixa acima.',
    errSoldOut: 'Já não há lugares suficientes nesta data. Escolhe menos lugares ou pede um aviso das próximas datas.',
    errPay: 'Não conseguimos abrir o pagamento. Tenta outra vez daqui a pouco ou escreve-nos para pitmasters@lisbonbbq.pt.',
    fDate: 'data',
    paidTitle: (n: string) => `Lugar reservado, ${n}!`,
    paidBody: (q: number, d: string) => `${q === 1 ? '1 lugar' : `${q} lugares`} para ${d}. Enviámos a confirmação para o teu email.`,
    pendingBody: 'Estamos a confirmar o pagamento. Recebes um email assim que estiver confirmado.',
    cancelledNote: 'O pagamento não foi concluído e não te cobrámos nada. O lugar continua disponível enquanto houver vagas.',
    futureTag: 'Prioridade exclusiva',
    futureTitle: 'Datas futuras',
    futureText: 'Nenhuma destas datas dá? Entra na lista de espera e sê o primeiro a garantir vaga nas próximas, antes de as divulgarmos ao público.',
    futureCta: 'Quero prioridade',
    altTitle: 'Diz-nos quando te dá jeito. Avisamos-te primeiro, antes de abrirmos ao público.',
    altCancelTitle: 'Esta data não dá? Avisamos-te da próxima.',
    altSlot: 'Quando te dá mais jeito?',
    altSubmit: 'Avisem-me',
    altDone: (n: string) => `Combinado, ${n}. Avisamos-te quando abrir uma data que te sirva.`,
    altConsent: 'Autorizo a Lisbon BBQ a guardar estes dados para me avisar de novas datas do workshop, de acordo com a ',
    groupApplied: (s: string) => `Desconto de acompanhante aplicado: poupam ${s}.`,
    calBook: 'Reservar',
    calGiftTag: 'Giftbox',
    calGiftTitle: 'Oferece um workshop',
    calGiftNote: 'Voucher aplicável em qualquer data de workshop futura.',
    calGiftCta: 'Oferecer',
    giftAlt: 'Caixa Giftbox do workshop de churrasco da Lisbon Barbecue & Churrasco',
    modeBook: 'Reservar lugar',
    modeGift: 'Oferecer Giftbox',
    giftH: 'Giftbox: oferece um workshop',
    giftP: 'Voucher de 1 lugar, válido 12 meses. Quem recebe escolhe a data. Inclui o workshop de 3 horas, a refeição à mesa longa e o avental.',
    gRecipient: 'Para quem é? (opcional)',
    gRecipientPh: 'Nome de quem recebe',
    gMessage: 'Mensagem (opcional)',
    gMessagePh: 'Parabéns! Vemo-nos na brasa.',
    gBuyer: 'O teu nome',
    gBuyerEmail: 'O teu email (o voucher chega aqui)',
    gConsent: 'Autorizo a Lisbon BBQ a guardar estes dados para processar a compra e enviar o voucher, de acordo com a ',
    gNote: 'O voucher chega por email logo após o pagamento, pronto a reencaminhar ou imprimir.',
    giftOkTitle: (n: string) => `Obrigado, ${n}!`,
    giftOkBody: 'Enviámos o voucher para o teu email, pronto a reencaminhar ou imprimir.',
    giftPending: 'Estamos a confirmar o pagamento. O voucher chega por email dentro de minutos.',
    giftCancelled: 'O pagamento da Giftbox não foi concluído e não te cobrámos nada.',
    vLink: 'Tens um voucher Giftbox?',
    vApply: 'Aplicar',
    vRemove: 'Remover',
    vApplied: (code: string) => `Voucher ${code} aplicado: 1 lugar oferecido.`,
    vExtra: (p: string) => `Os lugares extra ficam a ${p} cada.`,
    vErr: { not_found: 'Não encontrámos este código.', redeemed: 'Este voucher já foi usado.', expired: 'Este voucher expirou.', not_paid: 'Este voucher ainda não está ativo.', in_use: 'Este voucher está a ser usado numa reserva em curso. Tenta daqui a 30 minutos.' } as Record<string, string>,
    payFree: 'Confirmar reserva',
  },
  en: {
    heroBadge: 'BBQ workshop · Lisbon',
    heroAlt: 'Four men around a charcoal grill in the late afternoon, with a pitmaster explaining',
    h1: 'Never get the doneness wrong again.',
    h1Lines: ['Never get', 'the doneness', 'wrong again.'],
    heroP: 'Three hours around the grill, with a pitmaster by your side. At the end, you sit down at the long table to eat what you grilled with the crew.',
    ctaNotify: 'Tell me about the next dates',
    ctaGift: (p: string) => `Give a workshop · ${p}`,
    ctaNotifyNote: "Joining the list is free. You get 48 hours' priority access to new dates.",
    nextEyebrow: 'Next session',
    nextTba: 'Next session to be announced',
    nextTbaNote: "People on the waiting list hear first and get 48 hours' priority.",
    nextLeft: (n: number) => (n === 1 ? '1 spot available' : `${n} spots available`),
    voucherEyebrow: 'To give',
    voucherH2: 'Give a workshop',
    voucherLine: (p: string) => `Digital voucher for 1 person · ${p}`,
    voucherP: "You get it by email after payment, ready to print or forward. Valid for 12 months. They pick the date.",
    voucherInclH: "What's included",
    voucherIncl: ['3-hour hands-on workshop in Lisbon', 'Meal at the long table', 'Lisbon BBQ apron'],
    voucherFormH: 'Personalise your voucher',
    voucherHave: 'Already have a voucher? Use the code when you book your date.',
    pastEyebrow: 'Past editions',
    pastH2: 'Already sold out',
    pastP: "The last afternoons filled up. Join the list so you don't miss the next one.",
    doneListTitle: "You're on the list.",
    doneList: "When we open new dates, you'll get an email with 48 hours' priority.",
    extraH: 'Help us plan the afternoon (optional)',
    extraP: 'Three quick questions. Feel free to skip.',
    extraSave: 'Send answers',
    extraSkip: 'Skip',
    extraThanks: 'Thanks. Got it.',
    lNameOpt: 'Name (optional)',
    lPhoneOpt: 'Mobile (optional)',
    errPhone: 'That mobile number looks incomplete. Check it or leave the field empty.',
    qSlotOpt: 'Which day works best for you? (optional)',
    chips: ['Meal included', 'Live in Lisbon'],
    limited: 'Limited spots',
    inviteTitle: (n: string) => `${n} saved you a spot.`,
    inviteBody: (inv: number, pub: number) => `With this invite you pay €${inv} instead of €${pub}, and you stay at the same grill station.`,
    cta: 'Tell me about the next dates',
    ctaNote: 'Joining the list is free.',
    meetEyebrow: 'The workshop',
    meetH2: 'Meet the workshop',
    stats: [
      ['3 hours', 'live, in Lisbon'],
      ['Pitmasters', 'from Lisbon BBQ, with years of embers and hundreds of events'],
      ['Tongs in hand', 'every technique goes straight into practice'],
      ['Small group', 'for personal guidance'],
    ],
    beerH2: 'Learn, beer in hand',
    beerP: "There's always work to share around the fire. Someone holds the tongs, someone cuts, someone has an opinion about the salt. No icebreaker games, no introduction circles. There's a grill, a task and a beer. The conversation takes care of itself and ends, like all good barbecues, at the long table.",
    beerTag: 'Fire, long table, phone in your pocket.',
    beerAlt: 'Two men at the grill: one sprinkles coarse salt on the meat while the other points and gives his opinion, beer in hand',
    learnEyebrow: "What you'll master",
    learnH2: "Eight things you'll stop getting wrong",
    learnP: 'Charcoal, embers and the cuts people eat in Portugal. No smoker, no barbecue sauce.',
    learn: [
      { t: 'The grill', d: 'What makes a good grill and which tools are worth the money. How to prepare the grate before lighting the coals.' },
      { t: 'Tending the fire', d: 'Lighting the charcoal first time, setting up a hot zone and a cold zone, and how to keep the embers alive until the last piece.' },
      { t: 'Choosing the best cuts', d: 'Picanha, maminha, fraldinha. How to recognise each cut, know what to pick at the butcher and cut it against the grain.' },
      { t: 'Seasoning', d: 'Coarse salt, flor de sal or marinade? You know what goes on each meat, and when.' },
      { t: 'The Maillard reaction', d: "You understand why meat gets a crust and how to get one without overcooking the inside. It's the difference between grilling and steaming on the grill." },
      { t: 'Doneness', d: 'Nailing the doneness without cutting the meat open to peek. How to keep the meat juicy inside with texture outside.' },
      { t: 'Resting and carving', d: 'You let the meat rest for the right time and carve at the table, so it goes out hot.' },
      { t: 'Plating', d: 'How to serve the meat, with final touches and seasoning.' },
    ],
    flowEyebrow: 'How the afternoon goes',
    flowH2: 'From charcoal to table',
    steps: [
      { t: 'Arrival', d: 'Apron on, gloves on, drink in hand. Teamwork in pairs.' },
      { t: 'The fire', d: 'You light the charcoal and learn to read the embers.' },
      { t: 'The cuts', d: 'Knife in hand: picanha, maminha, fraldinha, pork belly and linguiça.' },
      { t: 'The grill', d: 'You do the grilling, next to your grill mate. The pitmaster coaches and guides.' },
      { t: 'The long table', d: 'We all sit down to eat what we grilled, with ice-cold beer and sides.' },
    ],
    tableAlt: 'A plate being passed from hand to hand along a long table',
    inclEyebrow: "What's included",
    inclH2: 'Everything. Just bring your appetite.',
    included: ['All the meat and sides', 'Full meal at the long table', 'Drinks: beer or house wine', 'Apron and recipe to take home', '1 pitmaster who teaches and guides you'],
    priceLabel: 'Workshop · per person',
    priceLabelInvite: 'Workshop · with invite',
    money: (n: number) => `€${n}`,
    insteadOf: (n: number) => `instead of ${n} euros`,
    vat: 'VAT included',
    priceNote: '3-hour hands-on workshop, with the full meal at the end.',
    pmEyebrow: 'The pitmasters',
    pmH2: 'Who runs the afternoon',
    pmP: 'Every class has one of these pitmasters beside you, from the first charcoal to the last cut.',
    pmAlt: (n: string) => `${n}, Lisbon BBQ pitmaster`,
    pitmasters: [
      { n: 'David', img: 'david-400.webp', bio: "A hobbyist turned expert. His workshops are meetups of friends who just haven't met yet.", q: '«Listen to that beautiful sizzle!»', lang: undefined as string | undefined },
      { n: 'Santiago', img: 'santiago-400.webp', bio: 'For over 5 years he has been bringing the flavours of his country to private events as a private chef. A specialist in cuts and Argentine parrilla.', q: '«Che, a Cristiano le encantaría este chimichurri»', lang: 'es-AR' as string | undefined },
    ],
    faqH2: 'Frequently asked questions',
    faqs: [
      { q: "I've never grilled. Can I come?", a: 'You can. We start with the charcoal unlit and explain everything from there. If you already grill, you will fine-tune your embers and doneness.' },
      { q: 'Can I come alone?', a: 'You should. The afternoon is designed for people who arrive not knowing anyone: the grill work is shared and there is just one table.' },
      { q: 'Do I have to talk to everyone?', a: 'No. Nobody makes you stand up and introduce yourself. Conversation grows out of what you are doing.' },
      { q: 'Is there a meat-free option?', a: 'This workshop is all about meat. If you have a dietary restriction, let us know by email at pitmasters@lisbonbbq.pt.' },
      { q: 'What if it rains?', a: 'The space is covered, so the workshop goes ahead regardless.' },
      { q: 'Can I give it as a gift?', a: 'Yes. The digital voucher costs €110, arrives by email right after payment and is valid for 12 months. They pick the date.' },
      { q: 'Cancellation policy', a: "If you can't make it, your place can be transferred to someone else or to another date." },
    ],
    calEyebrow: 'Calendar',
    calNext: 'Next workshop',
    calTba: 'To be announced',
    soldOut: 'Sold out',
    calMeta: '3 hours',
    recent: [
      { d: '20 September', s: 'Traditional Portuguese barbecue' },
      { d: '19 September', s: 'Brazilian-style barbecue' },
      { d: '6 September', s: 'Argentine-style barbecue' },
      { d: '5 September', s: 'Traditional Portuguese barbecue' },
    ],
    formEyebrow: 'Waiting list',
    formH2: 'Tell me about the next dates',
    formP: "All we need is your email. When we open new dates, people on the list hear first and get 48 hours' priority. You pay nothing now.",
    doneTitle: (n: string) => `You're in, ${n}.`,
    doneDup: 'This email was already on the list. Your spot is still saved and we will let you know before we open to the public.',
    inviteBoxTitle: 'You have an invite to give away.',
    inviteBoxText: (inv: number, pub: number) => `Anyone who signs up with your link joins your grill station, and you both pay €${inv} instead of €${pub}.`,
    inviteBoxMore: (inv: number) => `It works for as many mates as you like. Each pays €${inv}, and so do you.`,
    shareLabel: 'Share your invite',
    shareText: (inv: number, pub: number) => `Fancy learning to barbecue? With this link, we each get €${pub - inv} off.`,
    shareMore: 'Find out more ->',
    shareSubject: 'Lisbon BBQ barbecue workshop',
    shareCopy: 'Copy link',
    shareCopied: 'Link copied.',
    shareIgHint: 'Link copied. Paste it into an Instagram message or story.',
    lName: 'Name',
    phName: 'First and last name',
    lEmail: 'Email',
    lPhone: 'Mobile',
    qSlot: 'Which day works best for you?',
    qExp: 'Do you grill already?',
    qMotive: 'What brings you most?',
    qSource: 'How did you hear about us?',
    pickOne: 'Choose an option',
    consentBefore: 'I authorise Lisbon BBQ to store this data to contact me about the Lisbon BBQ barbecue workshop, in accordance with the GDPR. I can ask for it to be deleted at any time at ',
    consentMid: '. Read the ',
    consentLink: 'privacy policy',
    consentAfter: '.',
    submit: 'Tell me about the next dates',
    sending: 'Saving…',
    formNote: "Joining the list doesn't guarantee a spot or a date. When dates open, people on the list are told first.",
    errMissing: (list: string) => `Please fill in: ${list}.`,
    errConsent: 'To save your request we need your permission (box above).',
    errSend: "We couldn't save your request. Try again in a moment or write to us at pitmasters@lisbonbbq.pt.",
    fName: 'name',
    fEmail: 'a valid email',
    fPhone: 'mobile',
    fSlot: 'day',
    fExp: 'grilling experience',
    fMotive: 'what brings you',
    ctaBook: 'Book your spot',
    bookEyebrow: 'Dates and booking',
    bookH2: 'Pick a date',
    bookP: "Book your spot here and pay right away. You'll get the confirmation by email and the exact address a few days before.",
    spotsLeft: (n: number) => (n === 1 ? 'Only 1 spot left' : `Only ${n} spots left`),
    qDate: 'Date',
    qQty: 'How many spots?',
    perPerson: 'per person',
    total: 'Total',
    inviteApplied: 'Invite price applied.',
    bookConsentBefore: 'I agree that Lisbon BBQ may use this data to manage my booking, in accordance with the GDPR and the ',
    bookConsentAfter: '.',
    pay: (v: string) => `Pay ${v}`,
    bookCta: 'Book your spot',
    paying: 'Opening payment…',
    payTitle: 'Payment',
    payExpress: 'or pay with',
    payNow: (v: string) => `Pay ${v}`,
    payProcessing: 'Processing…',
    payChange: 'Change details',
    payNoteInline: "Secure payment processed by Stripe. We don't store your card details.",
    payNote: "Payment happens on Stripe's secure page. If you can't make it, your spot can be transferred to someone else or another date.",
    errBookConsent: 'To book, please tick the box above.',
    errSoldOut: "There aren't enough spots left on this date. Pick fewer spots or ask to hear about the next dates.",
    errPay: "We couldn't open the payment. Try again in a moment or write to us at pitmasters@lisbonbbq.pt.",
    fDate: 'date',
    paidTitle: (n: string) => `Spot booked, ${n}!`,
    paidBody: (q: number, d: string) => `${q === 1 ? '1 spot' : `${q} spots`} for ${d}. We've sent the confirmation to your email.`,
    pendingBody: "We're confirming your payment. You'll get an email as soon as it's confirmed.",
    cancelledNote: "The payment wasn't completed and you haven't been charged. The spot is still available while there are places left.",
    futureTag: 'Exclusive priority',
    futureTitle: 'Future dates',
    futureText: "None of these dates work? Join the waiting list and be the first to secure a spot on the next ones before we announce them to the public.",
    futureCta: 'I want priority',
    altTitle: "Tell us when suits you. We'll tell you first, before we open to the public.",
    altCancelTitle: "Can't make this date? We'll tell you about the next one.",
    altSlot: 'When suits you best?',
    altSubmit: 'Let me know',
    altDone: (n: string) => `Done, ${n}. We'll let you know when a date that suits you opens.`,
    altConsent: 'I authorise Lisbon BBQ to store this data to tell me about new workshop dates, in accordance with the ',
    groupApplied: (s: string) => `Companion discount applied: you save ${s}.`,
    calBook: 'Book',
    calGiftTag: 'Giftbox',
    calGiftTitle: 'Give a workshop',
    calGiftNote: 'Voucher valid for any future workshop date.',
    calGiftCta: 'Give',
    giftAlt: 'Lisbon Barbecue & Churrasco barbecue workshop Giftbox',
    modeBook: 'Book a spot',
    modeGift: 'Give a Giftbox',
    giftH: 'Giftbox: give a workshop',
    giftP: 'Voucher for 1 spot, valid for 12 months. They pick the date. Includes the 3-hour workshop, the meal at the long table and the apron.',
    gRecipient: "Who's it for? (optional)",
    gRecipientPh: "Recipient's name",
    gMessage: 'Message (optional)',
    gMessagePh: 'Happy birthday! See you at the embers.',
    gBuyer: 'Your name',
    gBuyerEmail: 'Your email (the voucher goes here)',
    gConsent: 'I authorise Lisbon BBQ to store this data to process the purchase and send the voucher, in accordance with the ',
    gNote: "The voucher arrives by email right after payment, ready to forward or print.",
    giftOkTitle: (n: string) => `Thank you, ${n}!`,
    giftOkBody: "We've sent the voucher to your email, ready to forward or print.",
    giftPending: "We're confirming the payment. The voucher will arrive by email in a few minutes.",
    giftCancelled: "The Giftbox payment wasn't completed and you haven't been charged.",
    vLink: 'Have a Giftbox voucher?',
    vApply: 'Apply',
    vRemove: 'Remove',
    vApplied: (code: string) => `Voucher ${code} applied: 1 spot covered.`,
    vExtra: (p: string) => `Extra spots are ${p} each.`,
    vErr: { not_found: "We couldn't find this code.", redeemed: 'This voucher has already been used.', expired: 'This voucher has expired.', not_paid: "This voucher isn't active yet.", in_use: 'This voucher is being used in a booking in progress. Try again in 30 minutes.' } as Record<string, string>,
    payFree: 'Confirm booking',
  },
};

type Edition = {
  id: string; date: string; startTime: string; endTime: string; titlePt: string; titleEn: string;
  location: string; price: number; invitePrice: number | null; capacity: number; left: number; status: string;
};

const MONTHS = {
  pt: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};
const WEEKDAYS = {
  pt: ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
};
const hour = (t: string) => { const [h, m] = t.split(':'); return m && m !== '00' ? `${Number(h)}h${m}` : `${Number(h)}h`; };
// "29 novembro" / "29 November"
const edDay = (e: Edition, lang: Lang) => { const [, m, d] = e.date.split('-').map(Number); return `${d} ${MONTHS[lang][m - 1]}`; };
// "domingo, 29 novembro, 12h–15h"
// Vagas mostradas: 5 abaixo das reais (16 → 11), nunca abaixo de 5 enquanto
// houver mais de 5; com 5 ou menos reais, mostra o número real. As 5 de
// margem ficam para convites, Giftbox e waiting list. A compra fica limitada ao
// número mostrado (maxQty), para o "Restam X" ser sempre verdade para quem compra.
const shownLeft = (left: number) => (left > 10 ? left - 5 : Math.min(left, 5));

const edWhen = (e: Edition, lang: Lang) => {
  const [y, m, d] = e.date.split('-').map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${WEEKDAYS[lang][dow]}, ${edDay(e, lang)}, ${hour(e.startTime)}–${hour(e.endTime)}`;
};

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'];

const FlameMark: React.FC<{ size?: number; fill?: string; stroke?: string }> = ({ size = 32, fill = '#F4B41A', stroke = '#1A1A1A' }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
  </svg>
);

// ── Pagamento dentro do site (Stripe Elements com Checkout Sessions) ──
// A chave pública é lida no build (Vite). Sem ela, o site mantém o
// redirecionamento para a página da Stripe.
const STRIPE_PK = (import.meta as any).env?.VITE_STRIPE_PUBLISHABLE_KEY as string | undefined;
const EMBEDDED_PAY = !!STRIPE_PK;
let stripePromise: Promise<any> | null = null;
const getStripe = () => {
  if (!stripePromise) stripePromise = import('@stripe/stripe-js').then((m) => m.loadStripe(STRIPE_PK!, { locale: 'auto' }));
  return stripePromise;
};

// Telemóvel em formato internacional para a Stripe (MB Way e afins): 912 345 678 → +351912345678.
const toE164 = (raw: string) => {
  const t = (raw || '').trim();
  if (!t) return undefined;
  if (t.startsWith('+')) return '+' + t.slice(1).replace(/\D/g, '');
  const d = t.replace(/\D/g, '');
  if (d.startsWith('00')) return '+' + d.slice(2);
  if (d.length === 9) return '+351' + d;
  if (d.startsWith('351') && d.length === 12) return '+' + d;
  return undefined;
};

const EmbeddedPay: React.FC<{
  clientSecret: string; amount: string; lang: 'pt' | 'en'; email?: string; phone?: string;
  labels: { title: string; express: string; payNow: (v: string) => string; processing: string; change: string; note: string; error: string };
  onChange: () => void;
}> = ({ clientSecret, amount, lang, email, phone, labels, onChange }) => {
  const expressRef = useRef<HTMLDivElement>(null);
  const paymentRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<any>(null);
  const [ready, setReady] = useState(false);
  const [hasExpress, setHasExpress] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    let cancelled = false;
    let els: any[] = [];
    (async () => {
      try {
        const stripe = await getStripe();
        if (cancelled || !stripe) return;
        const phoneNumber = toE164(phone || '');
        const checkout = stripe.initCheckoutElementsSdk({
          clientSecret,
          // Telemóvel já pedido no nosso formulário vai pré-preenchido (ex.: MB Way). O email
          // já segue na sessão (customer_email); a Stripe não deixa voltar a defini-lo aqui.
          ...(phoneNumber ? { defaultValues: { phoneNumber } } : {}),
          elementsOptions: {
            appearance: {
              theme: 'night',
              variables: {
                colorPrimary: '#F4B41A', colorBackground: '#242424', colorText: '#FFFFFF',
                colorDanger: '#FF6B6B', borderRadius: '0px', fontFamily: 'Rubik, system-ui, sans-serif', spacingUnit: '4px',
              },
              rules: { '.Input': { border: '2px solid rgba(255,255,255,0.4)' }, '.AccordionItem': { border: '2px solid rgba(255,255,255,0.4)' } },
            },
          },
        });
        const express = checkout.createExpressCheckoutElement({
          buttonHeight: 48, buttonTheme: { applePay: 'white', googlePay: 'white' }, layout: { maxColumns: 2, maxRows: 1 },
          // Botões rápidos: Apple Pay e Google Pay lado a lado (sem Link)
          paymentMethods: { applePay: 'always', googlePay: 'always', link: 'never', amazonPay: 'never', klarna: 'never', paypal: 'never' },
        } as any);
        express.on('ready', (e: any) => { if (!cancelled) setHasExpress(!!e?.availablePaymentMethods && Object.values(e.availablePaymentMethods).some(Boolean)); });
        express.on('confirm', async (event: any) => {
          const a = actionsRef.current;
          if (!a) return;
          const r = await a.confirm({ expressCheckoutConfirmEvent: event });
          if (r?.type === 'error') setErr(r.error?.message || labels.error);
        });
        const payment = checkout.createPaymentElement({
          layout: { type: 'accordion', defaultCollapsed: false, radios: 'always', spacedAccordionItems: true },
          paymentMethodOrder: ['mb_way', 'card', 'klarna', 'revolut_pay'],
          // Carteiras só nos botões rápidos do topo, para não aparecerem duas vezes
          wallets: { applePay: 'never', googlePay: 'never', link: 'never' },
        } as any);
        if (expressRef.current) express.mount(expressRef.current);
        if (paymentRef.current) payment.mount(paymentRef.current);
        els = [express, payment];
        const res = await checkout.loadActions();
        if (cancelled) return;
        if (res.type === 'success') { actionsRef.current = res.actions; setReady(true); }
        else { console.error('[workshop-pay] loadActions', res.error); setErr(labels.error); }
      } catch (e) {
        console.error('[workshop-pay] init', e);
        if (!cancelled) setErr(labels.error);
      }
    })();
    return () => { cancelled = true; els.forEach((e) => { try { e.destroy(); } catch { /* já desmontado */ } }); };
  }, [clientSecret]); // eslint-disable-line react-hooks/exhaustive-deps

  const pay = async () => {
    if (!actionsRef.current) return;
    setBusy(true); setErr('');
    try {
      const r = await actionsRef.current.confirm({ redirect: 'always' });
      if (r?.type === 'error') { setErr(r.error?.message || labels.error); setBusy(false); }
    } catch {
      setErr(labels.error); setBusy(false);
    }
  };

  return (
    <div className="border-4 border-bbq-yellow p-5 flex flex-col gap-4" lang={lang}>
      <div className="flex justify-between items-baseline gap-3">
        <span className="font-black text-sm tracking-[0.1em] uppercase text-bbq-yellow">{labels.title}</span>
        <button type="button" onClick={onChange} className="text-sm font-bold underline underline-offset-4 text-white/80">{labels.change}</button>
      </div>
      <div ref={expressRef} />
      {hasExpress && (
        <div className="flex items-center gap-3 text-xs font-black tracking-[0.1em] uppercase text-white/60">
          <span className="flex-1 h-px bg-white/20" />{labels.express}<span className="flex-1 h-px bg-white/20" />
        </div>
      )}
      <div ref={paymentRef} className="min-h-[120px]" />
      {err && <p role="alert" className="m-0 px-4 py-3 border-4 border-bbq-red font-bold leading-snug">{err}</p>}
      <button type="button" onClick={pay} disabled={!ready || busy}
        className="bg-bbq-yellow text-bbq-black border-4 border-bbq-black font-black uppercase tracking-wider text-lg px-8 py-4 min-h-[56px] disabled:opacity-60"
        style={{ boxShadow: '4px 4px 0 0 #d91a2a' }}>
        {busy ? labels.processing : labels.payNow(amount)}
      </button>
      <p className="m-0 text-xs leading-normal text-white/60">{labels.note}</p>
    </div>
  );
};

type BtnVariant = 'accent' | 'dark';
const Btn: React.FC<{ variant?: BtnVariant; onClick?: () => void; type?: 'button' | 'submit'; disabled?: boolean; className?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({
  variant = 'accent', onClick, type = 'button', disabled, className = '', style, children,
}) => {
  const colors = variant === 'accent'
    ? 'bg-bbq-yellow text-bbq-black hover:bg-bbq-cream'
    : 'bg-bbq-black text-bbq-yellow hover:bg-bbq-red hover:text-white';
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={style}
      className={`${colors} border-4 border-bbq-black shadow-hard active:shadow-none active:translate-x-[2px] active:translate-y-[2px] font-black uppercase tracking-wider text-lg px-8 py-4 min-h-[56px] transition-colors disabled:opacity-60 disabled:cursor-wait ${className}`}
    >
      {children}
    </button>
  );
};

const Eyebrow: React.FC<{ color?: string; children: React.ReactNode }> = ({ color = 'text-bbq-yellow', children }) => (
  <span className={`font-black text-xs tracking-[0.1em] uppercase ${color}`}>{children}</span>
);

const H2: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h2 className="m-0 font-black uppercase leading-none tracking-tighter text-[clamp(2.25rem,6vw,3.75rem)]">{children}</h2>
);

const Choice: React.FC<{ options: { value: string; label: string }[]; value: string; onChange: (v: string) => void; label: string }> = ({ options, value, onChange, label }) => (
  <fieldset className="flex flex-col gap-2 border-0 p-0 m-0">
    <legend className="font-black text-sm tracking-[0.1em] uppercase mb-2">{label}</legend>
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={`min-h-[52px] px-4 border-4 font-black uppercase text-[0.9375rem] transition-colors ${on ? 'bg-bbq-yellow text-bbq-black border-bbq-yellow' : 'bg-transparent text-bbq-cream border-bbq-cream hover:border-bbq-yellow'}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  </fieldset>
);

const shareBtn = 'inline-flex items-center justify-center min-h-[48px] px-4 bg-bbq-cream text-bbq-black border-4 border-bbq-cream font-black uppercase text-sm tracking-wider no-underline transition-colors hover:bg-bbq-yellow hover:border-bbq-yellow cursor-pointer';

const inputCls = 'w-full box-border bg-white text-bbq-black border-4 border-bbq-black px-5 py-4 text-xl font-black outline-none focus:shadow-[0_0_0_4px_#F4B41A]';
// Telemóvel opcional: vazio passa; se for preenchido, tem de ter pelo menos 9 dígitos.
const badPhone = (p: string) => p.trim() !== '' && p.replace(/\D/g, '').length < 9;

export const WorkshopView: React.FC<{ lang?: Lang }> = ({ lang = 'pt' }) => {
  const L: Lang = lang === 'en' ? 'en' : 'pt';
  const c = COPY[lang];
  const opts = (list: typeof SLOTS) => list.map((o) => ({ value: o.value, label: o[lang] }));
  const formRef = useRef<HTMLElement>(null);
  const bookRef = useRef<HTMLElement>(null);
  const voucherRef = useRef<HTMLElement>(null);

  const params = useMemo(() => new URLSearchParams(typeof window !== 'undefined' ? window.location.search : ''), []);
  const variant = useMemo(() => {
    const fromUrl = (params.get('v') || '').toLowerCase();
    let v = WORKSHOP_PRICES[fromUrl] ? fromUrl : '';
    try {
      if (v) sessionStorage.setItem('workshop_variant', v);
      else v = sessionStorage.getItem('workshop_variant') || '';
    } catch { /* storage bloqueado: segue com a variante do URL */ }
    return WORKSHOP_PRICES[v] ? v : 'a';
  }, [params]);
  const inviteCode = useMemo(() => (params.get('c') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6), [params]);
  const utm = useMemo(() => {
    const o: Record<string, string> = {};
    UTM_KEYS.forEach((k) => { const v = params.get(k); if (v) o[k] = v.slice(0, 200); });
    return Object.keys(o).length ? o : null;
  }, [params]);

  const [invite, setInvite] = useState<{ firstName: string; invitePrice: number; publicPrice: number } | null>(null);
  useEffect(() => {
    if (inviteCode.length !== 6) return;
    let cancelled = false;
    fetch(`/api/workshop-waitlist?c=${inviteCode}`)
      .then((r) => r.json())
      .then((d) => { if (!cancelled && d?.valid) setInvite({ firstName: d.firstName, invitePrice: d.invitePrice, publicPrice: d.publicPrice }); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [inviteCode]);

  // Datas à venda (workshop_editions). Com datas abertas, o preço mostrado é o
  // da data (o mesmo que a API cobra) e os botões levam à reserva.
  const [editions, setEditions] = useState<Edition[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetch('/api/workshop-waitlist?task=editions')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (!cancelled) setEditions(Array.isArray(d?.editions) ? d.editions : []); })
      .catch(() => { if (!cancelled) setEditions([]); });
    return () => { cancelled = true; };
  }, []);
  const openEditions = (editions || []).filter((e) => e.status === 'available' && e.left > 0);
  const nextEdition = openEditions[0] || null;

  const edPrices = nextEdition ? { public: nextEdition.price, invite: nextEdition.invitePrice ?? nextEdition.price } : null;
  const prices = edPrices
    ? (invite ? { public: edPrices.public, invite: edPrices.invite } : edPrices)
    : invite ? { public: invite.publicPrice, invite: invite.invitePrice } : WORKSHOP_PRICES[variant];
  const shownPrice = invite ? prices.invite : prices.public;
  const price = c.money(shownPrice);

  // O botão fixo no telemóvel esconde-se quando o formulário ou o rodapé estão
  // à vista: não faz falta junto ao formulário e taparia os links do rodapé
  // (privacidade, termos, cookies).
  const [hideSticky, setHideSticky] = useState(false);
  useEffect(() => {
    const targets = [formRef.current, bookRef.current, document.querySelector('footer')].filter(Boolean) as Element[];
    if (!targets.length || typeof IntersectionObserver === 'undefined') return;
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      setHideSticky(visible.size > 0);
    });
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [nextEdition]);

  const [openFaq, setOpenFaq] = useState(-1);
  const [form, setForm] = useState({ name: '', email: '', phone: '', slot: '', exp: '', motive: '', source: '', consent: false, website: '' });
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<{ firstName: string; duplicate?: boolean; inviteCode?: string; invitePrice?: number; publicPrice?: number; email?: string } | null>(null);
  // Passo opcional depois da inscrição: experiência, motivo e origem.
  const [extra, setExtra] = useState({ exp: '', motive: '', source: '' });
  const [extraState, setExtraState] = useState<'open' | 'sending' | 'done' | 'skipped'>('open');
  const sendExtra = async () => {
    if (!done?.inviteCode || !done.email || (!extra.exp && !extra.motive && !extra.source)) { setExtraState('skipped'); return; }
    setExtraState('sending');
    try {
      await fetch('/api/workshop-waitlist?task=profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inviteCode: done.inviteCode, email: done.email, experience: extra.exp, motive: extra.motive, heardFrom: extra.source }),
      });
      track('workshop_waitlist_profile', { lang, experience: extra.exp || undefined, motive: extra.motive || undefined, source: extra.source || undefined });
    } catch { /* opcional: falhar aqui não afeta a inscrição */ }
    setExtraState('done');
  };
  const [shareNote, setShareNote] = useState('');
  useEffect(() => { setShareNote(''); }, [lang]);

  const set = (k: keyof typeof form) => (v: any) => { setForm((f) => ({ ...f, [k]: v })); setError(''); };

  const goForm = (where: string) => {
    track('workshop_cta_click', { where, variant, lang, target: nextEdition ? 'booking' : 'waitlist' });
    (nextEdition ? bookRef : formRef).current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  // «Avisem-me das próximas datas»: com datas à venda abre o registo curto dentro
  // do bloco de compra; sem datas leva ao formulário da lista de espera.
  const goNotify = (where: string) => {
    track('workshop_cta_click', { where, variant, lang, target: 'waitlist' });
    if (nextEdition) { setAltOpen(true); bookRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const ctaLabel = nextEdition ? c.ctaBook : c.cta;

  // ── Reserva com pagamento ──
  const [book, setBook] = useState({ editionId: '', qty: 1, name: '', email: '', phone: '', consent: false, website: '' });
  const [bookError, setBookError] = useState('');
  const [paying, setPaying] = useState(false);
  useEffect(() => {
    if (!book.editionId && nextEdition) setBook((b) => ({ ...b, editionId: nextEdition.id }));
  }, [nextEdition, book.editionId]);
  const setB = (k: keyof typeof book) => (v: any) => { setBook((b) => ({ ...b, [k]: v })); setBookError(''); };
  const chosen = openEditions.find((e) => e.id === book.editionId) || null;
  // Preço a dois: a partir de 2 lugares todos pagam o preço de convite. Não
  // acumula com o convite. A API (createCheckout) aplica a mesma regra.
  const discounted = (ed: Edition, qty: number) => !!ed.invitePrice && ed.invitePrice < ed.price && (!!invite || qty >= 2);
  const unitFor = (ed: Edition, qty: number) => (discounted(ed, qty) ? ed.invitePrice! : ed.price);
  const unitPrice = chosen ? unitFor(chosen, book.qty) : 0;
  const groupOn = !!chosen && !invite && book.qty >= 2 && discounted(chosen, book.qty);
  const groupSaving = chosen && groupOn ? (chosen.price - unitPrice) * book.qty : 0;
  const maxQty = chosen ? Math.min(6, shownLeft(chosen.left)) : 1;

  // ── Giftbox ──
  const giftReturn = params.get('giftbox');
  // O voucher tem secção própria. O formulário abre ao clicar em «Oferecer workshop».
  const [giftOpen, setGiftOpen] = useState(!!giftReturn);
  const [gift, setGift] = useState({ buyerName: '', buyerEmail: '', buyerPhone: '', recipientName: '', message: '', consent: false, website: '' });
  const [giftError, setGiftError] = useState('');
  const [giftPaying, setGiftPaying] = useState(false);
  const [giftDone, setGiftDone] = useState<{ status: string; firstName: string } | null>(null);
  const setG = (k: keyof typeof gift) => (v: any) => { setGift((g) => ({ ...g, [k]: v })); setGiftError(''); };
  const giftTotal = GIFT_PRICE;
  const openGift = (where: string) => {
    track('workshop_giftbox_click', { where, lang });
    setGiftOpen(true);
    setTimeout(() => document.getElementById('voucher-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };
  useEffect(() => {
    const sid = params.get('session_id');
    if (giftReturn !== 'ok' || !sid) return;
    let cancelled = false;
    fetch(`/api/workshop-waitlist?task=gift&session_id=${encodeURIComponent(sid)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (cancelled || !d) return;
        setGiftDone(d);
        if (d.status === 'paid') {
          const key = `workshop_gift_${sid}`;
          let seen = false;
          try { seen = !!sessionStorage.getItem(key); sessionStorage.setItem(key, '1'); } catch { /* sem storage */ }
          if (!seen) track('workshop_giftbox_purchase', { value: GIFT_PRICE, currency: 'EUR', lang, event_id: d.giftId });
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [params, giftReturn, lang]);
  useEffect(() => {
    if (giftReturn) setTimeout(() => voucherRef.current?.scrollIntoView({ block: 'start' }), 300);
  }, [giftReturn]);
  const payGift = async (e: React.FormEvent) => {
    e.preventDefault();
    const missing: string[] = [];
    if (!gift.buyerName.trim()) missing.push(c.fName);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(gift.buyerEmail.trim())) missing.push(c.fEmail);
    if (missing.length) { setGiftError(c.errMissing(missing.join(', '))); return; }
    if (badPhone(gift.buyerPhone)) { setGiftError(c.errPhone); return; }
    if (!gift.consent) { setGiftError(c.errBookConsent); return; }
    setGiftPaying(true);
    try {
      const r = await fetch('/api/workshop-waitlist?task=gift-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...gift, lang, utm, embedded: EMBEDDED_PAY, capi: metaContext() }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !(d?.url || d?.clientSecret)) throw new Error(d?.error || 'failed');
      identifyLead({ email: gift.buyerEmail.trim(), name: gift.buyerName.trim(), phone: gift.buyerPhone.trim() || undefined });
      track('workshop_giftbox_checkout_started', { value: giftTotal, lang, embedded: !!d.clientSecret });
      if (d.clientSecret) { setPayStage({ kind: 'gift', clientSecret: d.clientSecret, amount: giftTotal }); setGiftPaying(false); return; }
      window.location.href = d.url;
    } catch {
      setGiftError(c.errPay);
      setGiftPaying(false);
    }
  };

  // Voucher Giftbox na reserva: cobre 1 lugar; os extra pagam o preço de acompanhante.
  const [voucherOpen, setVoucherOpen] = useState(!!params.get('gift'));
  const [voucherInput, setVoucherInput] = useState((params.get('gift') || '').toUpperCase());
  const [voucher, setVoucher] = useState<string | null>(null);
  const [voucherError, setVoucherError] = useState('');
  const fmtGift = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;
  const applyVoucher = async (raw?: string) => {
    const code = (raw ?? voucherInput).toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length !== 8) { setVoucherError(c.vErr.not_found); return; }
    try {
      const r = await fetch(`/api/workshop-waitlist?task=gift-check&code=${code}`);
      const d = await r.json().catch(() => ({}));
      if (d?.valid) { setVoucher(code); setVoucherError(''); track('workshop_giftbox_voucher_applied', { lang }); }
      else setVoucherError(c.vErr[d?.reason] || c.vErr.not_found);
    } catch {
      setVoucherError(c.errPay);
    }
  };
  useEffect(() => { if (params.get('gift')) applyVoucher(params.get('gift')!); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const companionUnit = chosen ? (chosen.invitePrice ?? chosen.price) : 0;
  const total = voucher ? companionUnit * Math.max(0, book.qty - 1) : unitPrice * book.qty;

  // Sessão de pagamento embebida aberta (reserva ou Giftbox). Se os dados mudam, volta ao formulário.
  const [payStage, setPayStage] = useState<{ kind: 'book' | 'gift'; clientSecret: string; amount: number } | null>(null);
  useEffect(() => { setPayStage((ps) => (ps?.kind === 'book' ? null : ps)); }, [book.editionId, book.qty, voucher]);
  const payLabels = { title: c.payTitle, express: c.payExpress, payNow: c.payNow, processing: c.payProcessing, change: c.payChange, note: c.payNoteInline, error: c.errPay };

  const pay = async (e: React.FormEvent) => {
    e.preventDefault();
    const missing: string[] = [];
    if (!chosen) missing.push(c.fDate);
    if (!book.name.trim()) missing.push(c.fName);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(book.email.trim())) missing.push(c.fEmail);
    if (book.phone.replace(/\D/g, '').length < 9) missing.push(c.fPhone);
    if (missing.length) { setBookError(c.errMissing(missing.join(', '))); return; }
    if (!book.consent) { setBookError(c.errBookConsent); return; }
    setPaying(true);
    try {
      const r = await fetch('/api/workshop-waitlist?task=checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          editionId: book.editionId, quantity: book.qty, name: book.name, email: book.email, phone: book.phone,
          consent: book.consent, website: book.website, lang, inviteCode: invite ? inviteCode : undefined, utm,
          giftCode: voucher || undefined,
          embedded: EMBEDDED_PAY,
          capi: metaContext(),
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.status === 409 && d?.error === 'gift_invalid') { setVoucher(null); setVoucherError(c.vErr[d.reason] || c.vErr.not_found); setBookError(c.vErr[d.reason] || c.vErr.not_found); setPaying(false); return; }
      if (r.status === 409) { setBookError(c.errSoldOut); setPaying(false); return; }
      identifyLead({ email: book.email.trim(), name: book.name.trim(), phone: book.phone.trim() });
      if (r.ok && d?.free && d.booking) {
        track('workshop_purchase', { edition: book.editionId, quantity: book.qty, value: 0, currency: 'EUR', gift: true, lang });
        setPaid(d.booking);
        setPaying(false);
        bookRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (!r.ok || !(d?.url || d?.clientSecret)) throw new Error(d?.error || 'failed');
      track('workshop_checkout_started', { edition: book.editionId, quantity: book.qty, value: total, invited: !!invite, gift: !!voucher, lang, embedded: !!d.clientSecret });
      if (d.clientSecret) { setPayStage({ kind: 'book', clientSecret: d.clientSecret, amount: total }); setPaying(false); return; }
      window.location.href = d.url;
    } catch {
      setBookError(c.errPay);
      setPaying(false);
    }
  };

  // Regresso da Stripe: ?reserva=ok&session_id=… ou ?reserva=cancelada
  const returnState = params.get('reserva');
  const [paid, setPaid] = useState<{ status: string; firstName: string; quantity: number; amount: number; edition: Edition | null } | null>(null);
  useEffect(() => {
    const sid = params.get('session_id');
    if (returnState !== 'ok' || !sid) return;
    let cancelled = false;
    fetch(`/api/workshop-waitlist?task=booking&session_id=${encodeURIComponent(sid)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (cancelled || !d) return;
        setPaid(d);
        if (d.status === 'paid') {
          const key = `workshop_paid_${sid}`;
          let seen = false;
          try { seen = !!sessionStorage.getItem(key); sessionStorage.setItem(key, '1'); } catch { /* sem storage */ }
          if (!seen) track('workshop_purchase', { edition: d.edition?.id, quantity: d.quantity, value: d.amount, currency: 'EUR', lang, event_id: d.bookingId });
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [params, returnState, lang]);
  useEffect(() => {
    if (returnState) setTimeout(() => bookRef.current?.scrollIntoView({ block: 'start' }), 300);
  }, [returnState]);

  // ── Lista de espera curta, dentro do bloco de compra ──
  const [altOpen, setAltOpen] = useState(returnState === 'cancelada');
  const [quick, setQuick] = useState({ name: '', email: '', phone: '', slot: '', consent: false, website: '' });
  const [quickError, setQuickError] = useState('');
  const [quickSending, setQuickSending] = useState(false);
  const [quickDone, setQuickDone] = useState('');
  const setQ = (k: keyof typeof quick) => (v: any) => { setQuick((q) => ({ ...q, [k]: v })); setQuickError(''); };
  const submitQuick = async (e: React.FormEvent) => {
    e.preventDefault();
    // Só o email e o consentimento são obrigatórios.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(quick.email.trim())) { setQuickError(c.errMissing(c.fEmail)); return; }
    if (badPhone(quick.phone)) { setQuickError(c.errPhone); return; }
    if (!quick.consent) { setQuickError(c.errConsent); return; }
    setQuickSending(true);
    try {
      const r = await fetch('/api/workshop-waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quick: true, name: quick.name, email: quick.email, phone: quick.phone, preferredSlot: quick.slot,
          consent: quick.consent, website: quick.website, lang,
          priceVariant: variant, inviteCode: invite ? inviteCode : undefined,
          utm, landingUrl: window.location.href, referrer: document.referrer || undefined,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d?.ok) throw new Error(d?.error || 'failed');
      identifyLead({ email: quick.email.trim(), name: quick.name.trim(), phone: quick.phone.trim() || undefined });
      track('workshop_waitlist_submitted', { variant, lang, quick: true, from: returnState === 'cancelada' ? 'checkout_cancelled' : 'booking', slot: quick.slot, invited: !!d.invited, duplicate: !!d.duplicate });
      setQuickDone(d.firstName || quick.name.trim().split(' ')[0] || '-');
      setDone({ firstName: d.firstName || quick.name.trim().split(' ')[0], duplicate: d.duplicate, inviteCode: d.inviteCode, invitePrice: d.invitePrice, publicPrice: d.publicPrice, email: quick.email.trim() });
    } catch {
      setQuickError(c.errSend);
    } finally {
      setQuickSending(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Primeiro passo: só email e consentimento são obrigatórios. Nome e horário são
    // opcionais; experiência, motivo e origem ficam para depois (passo opcional).
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) { setError(c.errMissing(c.fEmail)); return; }
    if (badPhone(form.phone)) { setError(c.errPhone); return; }
    if (!form.consent) { setError(c.errConsent); return; }

    setSending(true);
    try {
      const r = await fetch('/api/workshop-waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name, email: form.email, phone: form.phone,
          preferredSlot: form.slot,
          consent: form.consent, website: form.website, lang,
          priceVariant: variant, inviteCode: invite ? inviteCode : undefined,
          utm, landingUrl: window.location.href, referrer: document.referrer || undefined,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d?.ok) throw new Error(d?.error || 'failed');
      identifyLead({ email: form.email.trim(), name: form.name.trim() || undefined, phone: form.phone.trim() || undefined });
      track('workshop_waitlist_submitted', { variant, lang, invited: !!d.invited, slot: form.slot || undefined, has_name: !!form.name.trim(), duplicate: !!d.duplicate });
      setDone({ firstName: d.firstName || form.name.trim().split(' ')[0], duplicate: d.duplicate, inviteCode: d.inviteCode, invitePrice: d.invitePrice, publicPrice: d.publicPrice, email: form.email.trim() });
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch {
      setError(c.errSend);
    } finally {
      setSending(false);
    }
  };

  const canShare = !!(done && !done.duplicate && done.inviteCode && done.invitePrice && done.publicPrice);
  const inviteUrl = canShare ? `${window.location.origin}/workshop?c=${done!.inviteCode}${lang === 'en' ? '&lang=en' : ''}` : '';
  const shareText = canShare ? c.shareText(done!.invitePrice!, done!.publicPrice!) : '';
  const shareFull = `${shareText} ${c.shareMore} ${inviteUrl}`;
  const enc = encodeURIComponent;
  const shareChannels: { id: string; label: string; href: string }[] = canShare ? [
    { id: 'whatsapp', label: 'WhatsApp', href: `https://wa.me/?text=${enc(shareFull)}` },
    { id: 'telegram', label: 'Telegram', href: `https://t.me/share/url?url=${enc(inviteUrl)}&text=${enc(shareText)}` },
    { id: 'facebook', label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${enc(inviteUrl)}` },
    { id: 'email', label: 'Email', href: `mailto:?subject=${enc(c.shareSubject)}&body=${enc(shareFull)}` },
  ] : [];

  const copyInvite = async (): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      return true;
    } catch {
      return false;
    }
  };
  const shareCopy = async () => {
    track('workshop_invite_shared', { channel: 'copy', lang, variant });
    setShareNote((await copyInvite()) ? c.shareCopied : inviteUrl);
  };
  // O Instagram não tem endereço de partilha para páginas web: no telemóvel abre-se
  // a folha de partilha do sistema (onde o Instagram aparece), no computador
  // copia-se o link e abre-se a caixa de mensagens.
  // Caixa de partilha do convite (lista completa e registo curto no bloco de compra).
  const renderShare = () => canShare ? (
    <div className="border-4 border-bbq-yellow p-6 flex flex-col gap-4">
                  <p className="m-0 font-black uppercase text-xl leading-tight text-bbq-yellow">{c.inviteBoxTitle}</p>
                  <p className="m-0 leading-normal">{c.inviteBoxText(done.invitePrice!, done.publicPrice!)}</p>
                  <p className="m-0 leading-normal">{c.inviteBoxMore(done.invitePrice!)}</p>
                  <span className="font-black text-sm tracking-[0.1em] uppercase">{c.shareLabel}</span>
                  <div className="flex flex-wrap gap-2">
                    {shareChannels.map((ch) => (
                      <a
                        key={ch.id}
                        href={ch.href}
                        target={ch.id === 'email' ? undefined : '_blank'}
                        rel="noopener noreferrer"
                        onClick={() => track('workshop_invite_shared', { channel: ch.id, lang, variant })}
                        className={shareBtn}
                      >
                        {ch.label}
                      </a>
                    ))}
                    <button type="button" onClick={shareInstagram} className={shareBtn}>Instagram</button>
                    <button type="button" onClick={shareCopy} className={shareBtn}>{c.shareCopy}</button>
                  </div>
                  <p role="status" className="m-0 text-sm font-bold break-all min-h-[1.25rem]">{shareNote}</p>
                </div>
  ) : null;

  const shareInstagram = async () => {
    track('workshop_invite_shared', { channel: 'instagram', lang, variant });
    if (typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title: c.shareSubject, text: `${shareText} ${c.shareMore}`, url: inviteUrl }); } catch { /* cancelado */ }
      return;
    }
    setShareNote((await copyInvite()) ? c.shareIgHint : inviteUrl);
    window.open('https://www.instagram.com/direct/inbox/', '_blank', 'noopener');
  };

  return (
    <div className="bg-bbq-black text-bbq-cream font-sans pb-16 md:pb-0">
      {/* HERO */}
      <section className="relative overflow-hidden border-b-4 border-bbq-yellow">
        <img
          src={`${IMG}/hero-1400.webp`}
          srcSet={`${IMG}/hero-800.webp 800w, ${IMG}/hero-1400.webp 1400w, ${IMG}/hero-1816.webp 1816w`}
          sizes="100vw"
          alt={c.heroAlt}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ objectPosition: '72% center' }}
          fetchPriority="high"
        />
        {/* Computador: escuro à esquerda (texto), limpo à direita (grupo e brasa). Telemóvel: o texto ocupa a largura toda, por isso escurece de baixo para cima. */}
        <div className="absolute inset-0 hidden md:block" style={{ background: 'linear-gradient(to right, rgba(26,26,26,0.92) 0%, rgba(26,26,26,0.7) 35%, rgba(26,26,26,0.15) 65%, rgba(26,26,26,0) 100%), linear-gradient(to top, rgba(26,26,26,0.85) 0%, rgba(26,26,26,0) 45%)' }} />
        <div className="absolute inset-0 md:hidden" style={{ background: 'linear-gradient(to top, rgba(26,26,26,0.95) 0%, rgba(26,26,26,0.8) 45%, rgba(26,26,26,0.25) 80%, rgba(26,26,26,0.1) 100%)' }} />
        {/* Primeiro ecrã compacto: os dois botões ficam logo a seguir ao título, para
            continuarem à vista com o aviso de cookies aberto (telemóvel e portátil). */}
        <div className="relative max-w-6xl mx-auto px-5 pb-24 md:pb-24 pt-10 md:pt-16 min-h-[calc(100svh-5.25rem)] md:min-h-[calc(100svh-4rem)] flex flex-col justify-end md:justify-center">
          <div className="flex flex-col gap-4 md:gap-5 max-w-[52rem]">
            <div className="max-[379px]:hidden">
              <span className="inline-block bg-bbq-yellow text-bbq-black border-2 border-bbq-black shadow-hard-sm px-3 py-1 font-black text-[10px] tracking-[0.05em] uppercase">{c.heroBadge}</span>
            </div>
            <h1 className="m-0 font-black uppercase tracking-tighter leading-[0.92] text-[min(clamp(2.4rem,11vw,6.25rem),11svh)]" style={{ textShadow: '5px 5px 0 #1a1a1a' }}>
              {c.h1Lines.map((l, i) => <span key={i} className="block whitespace-nowrap">{l}</span>)}
            </h1>
            {invite && (
              <div role="status" className="bg-bbq-yellow text-bbq-black border-4 border-bbq-black shadow-hard p-4 max-w-xl">
                <p className="m-0 font-black uppercase text-lg leading-tight">{c.inviteTitle(invite.firstName)}</p>
                <p className="m-0 mt-1 font-bold">{c.inviteBody(invite.invitePrice, invite.publicPrice)}</p>
              </div>
            )}
            <p className="m-0 text-lg md:text-xl leading-snug font-medium max-w-xl">
              {c.heroP}
            </p>
            <div className="flex flex-wrap gap-2">
              {c.chips.map((chip) => (
                <span key={chip} className="border-2 border-bbq-cream px-3 py-1.5 font-black text-[0.8125rem] tracking-[0.08em] uppercase">{chip}</span>
              ))}
              <span className="bg-bbq-yellow text-bbq-black border-2 border-bbq-yellow px-3 py-1.5 font-black text-[0.8125rem] tracking-[0.08em] uppercase">{c.limited}</span>
            </div>
          </div>
        </div>
      </section>

      {/* PRÓXIMA SESSÃO: data real quando existe, «por anunciar» quando não */}
      <section aria-label={c.nextEyebrow} className="bg-bbq-yellow text-bbq-black border-b-4 border-bbq-black">
        <div className="max-w-6xl mx-auto px-5 py-6 flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
          <div className="flex flex-col gap-1 flex-1 min-w-0">
            <span className="font-black text-xs tracking-[0.1em] uppercase text-bbq-red">{c.nextEyebrow}</span>
            {nextEdition ? (
              <>
                <span className="text-2xl md:text-3xl leading-none font-black uppercase tracking-tight">{edWhen(nextEdition, L)}</span>
                <span className="font-bold leading-snug">
                  {[nextEdition.location, c.money(nextEdition.price), c.nextLeft(shownLeft(nextEdition.left))].filter(Boolean).join(' · ')}
                </span>
              </>
            ) : (
              <>
                <span className="text-2xl md:text-3xl leading-none font-black uppercase tracking-tight">{c.nextTba}</span>
                <span className="font-bold leading-snug">{c.nextTbaNote}</span>
              </>
            )}
          </div>
          {nextEdition
            ? <Btn variant="dark" onClick={() => goForm('next_strip')}>{c.ctaBook}</Btn>
            : <Btn variant="dark" onClick={() => goNotify('next_strip')}>{c.ctaNotify}</Btn>}
        </div>
      </section>

      {/* CONHECE O WORKSHOP */}
      <section id="workshop" className="bg-bbq-cream text-bbq-black border-b-4 border-bbq-yellow">
        <div className="max-w-6xl mx-auto px-5 py-16 flex flex-col gap-10">
          <div className="flex flex-col gap-4 max-w-[46rem]">
            <Eyebrow color="text-bbq-red">{c.meetEyebrow}</Eyebrow>
            <H2>{c.meetH2}</H2>
          </div>
          <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(13rem, 1fr))' }}>
            {c.stats.map(([t, d]) => (
              <div key={t} className="bg-bbq-black text-bbq-cream border-4 border-bbq-black p-6 flex flex-col gap-2" style={{ boxShadow: '6px 6px 0 0 #d91a2a' }}>
                <span className="text-2xl leading-none font-black tracking-tight uppercase text-bbq-yellow">{t}</span>
                <span className="font-bold leading-snug">{d}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* APRENDER, COM CERVEJA NA MÃO */}
      <section className="bg-bbq-red text-white border-b-4 border-bbq-yellow">
        <div className="max-w-6xl mx-auto px-5 py-20 grid gap-10 items-center" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(18rem, 100%), 1fr))' }}>
          <div className="flex flex-col gap-5">
            <H2>{c.beerH2}</H2>
            <p className="m-0 text-lg leading-relaxed font-medium">{c.beerP}</p>
            <p className="m-0 font-black uppercase tracking-wide">{c.beerTag}</p>
          </div>
          <img
            src={`${IMG}/sal-opiniao-1000.webp`}
            srcSet={`${IMG}/sal-opiniao-600.webp 600w, ${IMG}/sal-opiniao-1000.webp 1000w`}
            sizes="(min-width: 768px) 50vw, 100vw"
            alt={c.beerAlt}
            className="w-full h-[28rem] object-cover border-4 border-bbq-black shadow-hard"
            style={{ objectPosition: 'center 40%' }}
            loading="lazy"
          />
        </div>
      </section>

      {/* O QUE ESTÁ INCLUÍDO + PREÇO */}
      <section className="max-w-6xl mx-auto px-5 py-20 grid gap-10 items-start" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(18rem, 100%), 1fr))' }}>
        <div className="flex flex-col gap-6">
          <Eyebrow>{c.inclEyebrow}</Eyebrow>
          <H2>{c.inclH2}</H2>
          <ul className="m-0 p-0 list-none flex flex-col gap-3 text-[1.0625rem] leading-snug">
            {c.included.map((x) => (
              <li key={x} className="flex gap-3 items-baseline"><span aria-hidden="true" className="text-bbq-yellow font-black">+</span><span>{x}</span></li>
            ))}
          </ul>
          <div className="flex flex-col gap-2 text-[0.9375rem] leading-normal">
          </div>
        </div>
        <div className="bg-bbq-yellow text-bbq-black border-4 border-bbq-cream p-8 flex flex-col gap-4" style={{ boxShadow: '8px 8px 0 0 #d91a2a' }}>
          <span className="font-black text-sm tracking-[0.1em] uppercase">{invite ? c.priceLabelInvite : c.priceLabel}</span>
          <div className="flex items-end gap-4 flex-wrap">
            <span className="text-8xl leading-[0.9] font-black tracking-tighter">{price}</span>
            {invite && <span className="text-3xl font-black line-through opacity-60 mb-2" aria-label={c.insteadOf(prices.public)}>{c.money(prices.public)}</span>}
          </div>
          <span className="self-start bg-bbq-black text-bbq-yellow px-3 py-1.5 font-black text-sm tracking-[0.1em] uppercase">{c.vat}</span>
          <p className="m-0 font-bold leading-snug">{c.priceNote}</p>
          <Btn variant="dark" onClick={() => goForm('price')}>{ctaLabel}</Btn>
        </div>
      </section>

      {/* PITMASTERS */}
      <section className="border-t-4 border-bbq-cream">
        <div className="max-w-6xl mx-auto px-5 py-20 flex flex-col gap-10">
          <div className="flex flex-col gap-4">
            <Eyebrow>{c.pmEyebrow}</Eyebrow>
            <H2>{c.pmH2}</H2>
            <p className="m-0 text-lg leading-normal">{c.pmP}</p>
          </div>
          <div className="grid gap-8" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(22rem, 100%), 1fr))' }}>
            {c.pitmasters.map((p) => (
              <div key={p.n} className="flex flex-wrap gap-5 items-start">
                <img src={`${IMG}/${p.img}`} alt={c.pmAlt(p.n)} width={208} height={208} loading="lazy" className="w-52 h-52 flex-none object-cover border-4 border-bbq-cream" />
                <div className="flex-[1_1_13rem] min-w-0 flex flex-col gap-2">
                  <h3 className="m-0 text-2xl font-black uppercase">{p.n}</h3>
                  <p className="m-0 leading-normal">{p.bio}</p>
                  <p lang={p.lang} className="m-0 leading-tight font-black text-lg uppercase text-bbq-yellow">{p.q}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* O QUE VAIS DOMINAR */}
      <section className="max-w-6xl mx-auto px-5 py-20 flex flex-col gap-10">
        <div className="flex flex-col gap-4 max-w-[44rem]">
          <Eyebrow>{c.learnEyebrow}</Eyebrow>
          <H2>{c.learnH2}</H2>
          <p className="m-0 text-lg leading-normal">{c.learnP}</p>
        </div>
        <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(16rem, 100%), 1fr))' }}>
          {c.learn.map((l, i) => (
            <div key={l.t} className="border-4 border-bbq-cream p-6 flex flex-col gap-2">
              <span aria-hidden="true" className="text-5xl leading-none font-black text-bbq-yellow">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="m-0 text-xl font-black uppercase tracking-tight">{l.t}</h3>
              <p className="m-0 leading-normal">{l.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* COMO CORRE A TARDE */}
      <section className="bg-bbq-cream text-bbq-black border-y-4 border-bbq-yellow">
        <div className="max-w-6xl mx-auto px-5 py-20 flex flex-col gap-10">
          <div className="flex flex-col gap-4">
            <Eyebrow color="text-bbq-red">{c.flowEyebrow}</Eyebrow>
            <H2>{c.flowH2}</H2>
          </div>
          <ol className="m-0 p-0 list-none grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(11rem, 100%), 1fr))' }}>
            {c.steps.map((s, i) => {
              const last = i === c.steps.length - 1;
              return (
                <li key={s.t} className={`${last ? 'bg-bbq-yellow' : 'bg-white'} border-4 border-bbq-black shadow-hard p-5 flex flex-col gap-2`}>
                  <span className={`text-4xl leading-none font-black ${last ? 'text-bbq-black' : 'text-bbq-red'}`}>{i + 1}</span>
                  <h3 className="m-0 text-lg font-black uppercase">{s.t}</h3>
                  <p className="m-0 leading-normal">{s.d}</p>
                </li>
              );
            })}
          </ol>
          <img
            src={`${IMG}/mesa-longa-1400.webp`}
            srcSet={`${IMG}/mesa-longa-800.webp 800w, ${IMG}/mesa-longa-1400.webp 1400w`}
            sizes="(min-width: 1152px) 1152px, 100vw"
            alt={c.tableAlt}
            className="w-full h-[22rem] object-cover border-4 border-bbq-black shadow-hard"
            style={{ filter: 'saturate(1.15) sepia(0.12) contrast(1.05)' }}
            loading="lazy"
          />
        </div>
      </section>

      {/* VOUCHER PARA OFERECER: secção própria. À esquerda o que é; à direita um cartão
          destacado com a giftbox, o preço e o formulário sempre à vista. */}
      <section id="voucher" ref={voucherRef} className="bg-bbq-black text-bbq-cream border-t-4 border-bbq-yellow scroll-mt-24">
        <div className="max-w-6xl mx-auto px-5 py-20 grid gap-10 lg:gap-14 items-start lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="flex flex-col gap-6 lg:sticky lg:top-28">
            <Eyebrow>{c.voucherEyebrow}</Eyebrow>
            <H2>{c.voucherH2}</H2>
            <p className="m-0 text-lg leading-relaxed font-medium">{c.voucherP}</p>
            <div className="flex flex-col gap-3">
              <span className="font-black text-sm tracking-[0.1em] uppercase">{c.voucherInclH}</span>
              <ul className="m-0 p-0 list-none flex flex-col gap-2 text-[1.0625rem] leading-snug">
                {c.voucherIncl.map((x) => (
                  <li key={x} className="flex gap-3 items-baseline"><span aria-hidden="true" className="text-bbq-yellow font-black">+</span><span>{x}</span></li>
                ))}
              </ul>
            </div>
            <p className="m-0 text-sm leading-normal text-white/70">{c.voucherHave}</p>
          </div>

          <div id="voucher-form" className="bg-bbq-cream text-bbq-black border-4 border-bbq-yellow p-6 sm:p-8 flex flex-col gap-6 scroll-mt-24" style={{ boxShadow: '10px 10px 0 0 #d91a2a' }}>
            {!giftOpen ? (
              /* Antes do clique: a giftbox em grande e o botão. No clique, o formulário ocupa o lugar da imagem. */
              <>
                <img src={GIFT_IMG} alt={c.giftAlt} width={600} height={625} loading="lazy" className="w-full max-w-[26rem] h-auto mx-auto block" />
                <div className="flex flex-col gap-2 items-center text-center">
                  <span className="bg-bbq-red text-white px-3 py-1 font-black text-xs tracking-[0.1em] uppercase">{c.calGiftTag}</span>
                  <span className="text-2xl sm:text-3xl leading-tight font-black uppercase tracking-tight">{c.voucherLine(c.money(GIFT_PRICE))}</span>
                </div>
                <Btn variant="dark" onClick={() => openGift('voucher_box')} className="w-full" style={{ boxShadow: '4px 4px 0 0 #d91a2a' }}>{c.modeGift}</Btn>
              </>
            ) : (
              <div className="flex flex-col gap-2">
                <span className="self-start bg-bbq-red text-white px-3 py-1 font-black text-xs tracking-[0.1em] uppercase">{c.calGiftTag}</span>
                <span className="text-2xl sm:text-3xl leading-tight font-black uppercase tracking-tight">{c.voucherLine(c.money(GIFT_PRICE))}</span>
              </div>
            )}
            {giftOpen && <>
            {giftReturn === 'cancelada' && !giftDone && (
              <p role="status" className="m-0 px-4 py-3 border-4 border-bbq-red font-bold leading-snug">{c.giftCancelled}</p>
            )}
            {giftDone ? (
              <div role="status" className="bg-bbq-yellow text-bbq-black border-4 border-bbq-black p-6 flex flex-col gap-3">
                {giftDone.status === 'paid' ? (
                  <>
                    <span className="text-3xl font-black uppercase tracking-tight">{c.giftOkTitle(giftDone.firstName)}</span>
                    <p className="m-0 text-lg leading-normal font-bold">{c.giftOkBody}</p>
                  </>
                ) : (
                  <p className="m-0 text-lg leading-normal font-bold">{c.giftPending}</p>
                )}
              </div>
            ) : (
              <form onSubmit={payGift} noValidate className="flex flex-col gap-5">
                <span className="text-xl leading-tight font-black uppercase tracking-tight">{c.voucherFormH}</span>
                <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
                  <label>Website<input tabIndex={-1} autoComplete="off" value={gift.website} onChange={(e) => setG('website')(e.target.value)} /></label>
                </div>
                <label className="flex flex-col gap-2">
                  <span className="font-black text-sm tracking-[0.1em] uppercase">{c.gRecipient}</span>
                  <input className={inputCls} type="text" placeholder={c.gRecipientPh} value={gift.recipientName} onChange={(e) => setG('recipientName')(e.target.value)} />
                </label>
                <div className="grid gap-5" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(14rem, 100%), 1fr))' }}>
                  <label className="flex flex-col gap-2">
                    <span className="font-black text-sm tracking-[0.1em] uppercase">{c.gBuyer}</span>
                    <input className={inputCls} type="text" autoComplete="name" placeholder={c.phName} value={gift.buyerName} onChange={(e) => setG('buyerName')(e.target.value)} />
                  </label>
                  <label className="flex flex-col gap-2">
                    <span className="font-black text-sm tracking-[0.1em] uppercase">{c.gBuyerEmail}</span>
                    <input className={inputCls} type="email" autoComplete="email" inputMode="email" placeholder="nome@email.pt" value={gift.buyerEmail} onChange={(e) => setG('buyerEmail')(e.target.value)} />
                  </label>
                </div>
                <label className="flex flex-col gap-2">
                  <span className="font-black text-sm tracking-[0.1em] uppercase">{c.lPhoneOpt}</span>
                  <input className={inputCls} type="tel" autoComplete="tel" inputMode="tel" placeholder="912 345 678" value={gift.buyerPhone} onChange={(e) => setG('buyerPhone')(e.target.value)} />
                </label>
                <label className="flex gap-3 items-start cursor-pointer leading-normal text-[0.9375rem]">
                  <input type="checkbox" checked={gift.consent} onChange={(e) => setG('consent')(e.target.checked)} className="w-6 h-6 m-0 flex-none accent-[#d91a2a]" />
                  <span>{c.gConsent}<a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-bbq-red font-bold underline">{c.consentLink}</a>.</span>
                </label>
                {giftError && <p role="alert" className="m-0 px-4 py-3 border-4 border-bbq-red font-bold leading-snug">{giftError}</p>}
                {payStage?.kind === 'gift' ? (
                  <div className="bg-bbq-black text-white"><EmbeddedPay clientSecret={payStage.clientSecret} amount={c.money(payStage.amount)} lang={lang} email={gift.buyerEmail.trim()} phone={gift.buyerPhone} labels={payLabels} onChange={() => setPayStage(null)} /></div>
                ) : (
                  <Btn type="submit" variant="dark" disabled={giftPaying} className="w-full" style={{ boxShadow: '4px 4px 0 0 #d91a2a' }}>{giftPaying ? c.paying : c.pay(c.money(giftTotal))}</Btn>
                )}
                <p className="m-0 text-sm leading-normal text-bbq-black/70">{c.gNote}</p>
              </form>
            )}
            </>}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-bbq-cream text-bbq-black border-t-4 border-bbq-yellow">
        <div className="max-w-3xl mx-auto px-5 py-20 flex flex-col gap-8">
          <H2>{c.faqH2}</H2>
          <div className="flex flex-col gap-3">
            {c.faqs.map((f, i) => {
              const open = openFaq === i;
              return (
                <div key={f.q} className="bg-white border-4 border-bbq-black">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenFaq(open ? -1 : i)}
                    className="w-full min-h-[56px] flex justify-between items-center gap-4 px-5 py-4 bg-transparent border-0 cursor-pointer text-[1.0625rem] font-black uppercase text-left text-bbq-black"
                  >
                    <span>{f.q}</span>
                    <span aria-hidden="true" className="text-2xl text-bbq-red">{open ? '−' : '+'}</span>
                  </button>
                  {open && <p className="m-0 px-5 pb-5 leading-relaxed text-gray-600">{f.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* EDIÇÕES ANTERIORES: design original do calendário (cartão vermelho da próxima
          sessão + cartões «Esgotado»), com o texto atualizado. */}
      <section id="calendario" className="bg-bbq-cream text-bbq-black border-t-4 border-bbq-yellow">
        <div className="max-w-6xl mx-auto px-5 py-20 flex flex-col gap-8">
          <div className="flex flex-col gap-4 max-w-[44rem]">
            <Eyebrow color="text-bbq-red">{c.calEyebrow}</Eyebrow>
            <H2>{c.pastEyebrow}</H2>
          </div>
          <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(14rem, 100%), 1fr))' }}>
            {(openEditions.length ? openEditions : [null]).map((ed) => (
              <div key={ed ? ed.id : 'next'} className="bg-bbq-red text-white border-4 border-bbq-black shadow-hard p-5 flex flex-col gap-3">
                <span className="font-black text-xs tracking-[0.1em] uppercase">{c.calNext}</span>
                <span className="text-2xl leading-tight font-black uppercase tracking-tight">{ed ? edDay(ed, L) : c.calTba}</span>
                <span className="font-bold text-[0.9375rem] leading-snug">{ed ? `${lang === 'en' ? ed.titleEn : ed.titlePt} · ${hour(ed.startTime)}–${hour(ed.endTime)}` : c.nextTbaNote}</span>
                <button type="button" onClick={() => { if (ed) { setBook((b) => ({ ...b, editionId: ed.id })); goForm('calendar'); } else goNotify('calendar'); }} className="mt-auto self-start bg-bbq-yellow text-bbq-black border-2 border-bbq-black shadow-hard-sm px-4 py-2 min-h-[44px] font-black text-xs tracking-[0.1em] uppercase">{ed ? c.calBook : c.ctaNotify}</button>
              </div>
            ))}
            {c.recent.slice(0, 3).map((r) => (
              <div key={r.d} className="bg-white border-4 border-bbq-black p-5 flex flex-col gap-3">
                <div className="flex justify-between items-start gap-3">
                  <span className="text-2xl leading-none font-black uppercase tracking-tight">{r.d}</span>
                  <span className="flex-none bg-bbq-red text-white px-2 py-1 font-black text-xs tracking-[0.08em] uppercase">{c.soldOut}</span>
                </div>
                <span className="font-black uppercase leading-tight">{r.s}</span>
                <span className="font-bold text-sm text-gray-600">{c.calMeta}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DATAS E RESERVA (pagamento Stripe) */}
      {(nextEdition || paid || returnState) && (
        <section id="datas" ref={bookRef} className="bg-bbq-black text-white border-t-4 border-bbq-yellow scroll-mt-24">
          <div className="max-w-2xl mx-auto px-5 py-20 flex flex-col gap-8">
            <div className="flex flex-col gap-4">
              <Eyebrow color="text-bbq-yellow">{c.bookEyebrow}</Eyebrow>
              <H2>{c.bookH2}</H2>
              <p className="m-0 text-[1.0625rem] leading-normal font-medium">{c.bookP}</p>
            </div>

            {paid && (
              <div role="status" className="bg-bbq-yellow text-bbq-black border-4 border-bbq-cream p-8 flex flex-col gap-3" style={{ boxShadow: '6px 6px 0 0 #d91a2a' }}>
                {paid.status === 'paid' ? (
                  <>
                    <span className="text-3xl font-black uppercase tracking-tight">{c.paidTitle(paid.firstName)}</span>
                    <p className="m-0 text-lg leading-normal font-bold">{c.paidBody(paid.quantity, paid.edition ? edWhen(paid.edition, L) : '')}</p>
                  </>
                ) : (
                  <p className="m-0 text-lg leading-normal font-bold">{c.pendingBody}</p>
                )}
              </div>
            )}
            {returnState === 'cancelada' && (
              <p role="status" className="m-0 px-4 py-3 border-4 border-bbq-yellow font-bold leading-snug">{c.cancelledNote}</p>
            )}

            {nextEdition && (
              <>
                <fieldset className="flex flex-col gap-3 border-0 p-0 m-0">
                  <legend className="font-black text-sm tracking-[0.1em] uppercase mb-2">{c.qDate}</legend>
                  {openEditions.map((ed) => {
                    const on = book.editionId === ed.id;
                    const p = unitFor(ed, book.qty);
                    return (
                      <button
                        key={ed.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => { setB('editionId')(ed.id); setB('qty')(Math.min(book.qty, Math.min(6, shownLeft(ed.left)))); }}
                        className={`text-left border-4 p-5 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center transition-colors ${on ? 'bg-bbq-yellow text-bbq-black border-bbq-cream shadow-[5px_5px_0_0_#d91a2a]' : 'bg-transparent text-white border-white/60 hover:border-bbq-yellow'}`}
                      >
                        <span className="flex flex-col gap-2 min-w-0">
                          {/* Urgência: selo vermelho com ponto a pulsar */}
                          <span className="self-start inline-flex items-center gap-2 bg-bbq-red text-white px-3 py-1 font-black text-xs tracking-[0.1em] uppercase">
                            <span className="relative flex h-2 w-2" aria-hidden="true">
                              <span className="absolute inline-flex h-full w-full rounded-full bg-white opacity-75 animate-ping" />
                              <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
                            </span>
                            {c.spotsLeft(shownLeft(ed.left))}
                          </span>
                          <span className="text-2xl leading-none font-black uppercase tracking-tight">{edWhen(ed, L)}</span>
                          <span className="font-bold leading-snug">{lang === 'en' ? ed.titleEn : ed.titlePt}</span>
                          <span className={`text-sm font-bold ${on ? 'text-bbq-black/70' : 'text-white/70'}`}>{ed.location}</span>
                        </span>
                        <span className="flex items-baseline gap-2 sm:flex-col sm:items-end sm:gap-1 sm:pl-4">
                          <span className="text-4xl leading-none font-black tracking-tight">{c.money(p)}</span>
                          <span className={`text-xs font-black tracking-[0.08em] uppercase ${on ? 'text-bbq-black/70' : 'text-white/70'}`}>{c.perPerson}</span>
                        </span>
                      </button>
                    );
                  })}
                </fieldset>
                <div className="flex flex-col gap-3">
                  {/* Datas futuras: waiting list com prioridade exclusiva (registo curto, mesmos emails e convites) */}
                  <button
                    type="button"
                    aria-expanded={altOpen}
                    onClick={() => { if (!altOpen) track('workshop_waitlist_link_open', { lang, where: 'future_box' }); setAltOpen(!altOpen); }}
                    className={`text-left border-4 border-dashed p-5 flex flex-col gap-2 transition-colors ${altOpen ? 'border-bbq-yellow' : 'border-white/40 hover:border-bbq-yellow'}`}
                  >
                    <span className="self-start bg-bbq-yellow text-bbq-black px-3 py-1 font-black text-xs tracking-[0.1em] uppercase">{c.futureTag}</span>
                    <span className="text-2xl leading-none font-black uppercase tracking-tight">{c.futureTitle}</span>
                    <span className="font-bold leading-snug text-white/80">{c.futureText}</span>
                    {!altOpen && <span className="font-black text-sm tracking-[0.1em] uppercase text-bbq-yellow underline underline-offset-4">{c.futureCta} →</span>}
                  </button>
                  {altOpen && (quickDone ? (
                  <div className="flex flex-col gap-4">
                    <p role="status" className="m-0 font-bold leading-snug">{done?.duplicate ? c.doneDup : `${c.doneListTitle} ${c.doneList}`}</p>
                    {renderShare()}
                  </div>
                ) : (
                  <form onSubmit={submitQuick} noValidate className="flex flex-col gap-4 border-4 border-bbq-yellow p-5">
                    <p className="m-0 font-black uppercase leading-tight">{returnState === 'cancelada' ? c.altCancelTitle : c.altTitle}</p>
                    <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
                      <label>Website<input tabIndex={-1} autoComplete="off" value={quick.website} onChange={(e) => setQ('website')(e.target.value)} /></label>
                    </div>
                    <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(13rem, 100%), 1fr))' }}>
                      <input aria-label={c.lEmail} className={inputCls} type="email" autoComplete="email" inputMode="email" placeholder="nome@email.pt" value={quick.email} onChange={(e) => setQ('email')(e.target.value)} />
                      <input aria-label={c.lNameOpt} className={inputCls} type="text" autoComplete="name" placeholder={c.lNameOpt} value={quick.name} onChange={(e) => setQ('name')(e.target.value)} />
                      <input aria-label={c.lPhoneOpt} className={inputCls} type="tel" autoComplete="tel" inputMode="tel" placeholder={c.lPhoneOpt} value={quick.phone} onChange={(e) => setQ('phone')(e.target.value)} />
                    </div>
                    <fieldset className="flex flex-col gap-2 border-0 p-0 m-0">
                      <legend className="font-black text-sm tracking-[0.1em] uppercase mb-2">{c.qSlotOpt}</legend>
                      <div className="flex flex-wrap gap-2">
                        {SLOTS.map((o) => (
                          <button key={o.value} type="button" aria-pressed={quick.slot === o.value} onClick={() => setQ('slot')(o.value)}
                            className={`min-h-[44px] px-4 border-2 font-bold ${quick.slot === o.value ? 'bg-bbq-yellow text-bbq-black border-bbq-yellow' : 'border-white text-white'}`}>
                            {o[lang]}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                    <label className="flex gap-3 items-start cursor-pointer leading-normal text-sm">
                      <input type="checkbox" checked={quick.consent} onChange={(e) => setQ('consent')(e.target.checked)} className="w-5 h-5 m-0 flex-none accent-[#f4b41a]" />
                      <span>{c.altConsent}<a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-bbq-yellow underline">{c.consentLink}</a>.</span>
                    </label>
                    {quickError && <p role="alert" className="m-0 px-4 py-3 border-4 border-bbq-yellow font-bold leading-snug">{quickError}</p>}
                    <div>
                      <button type="submit" disabled={quickSending} className="min-h-[48px] px-6 border-4 border-white text-white font-black uppercase tracking-wider text-sm hover:bg-white hover:text-bbq-black transition-colors disabled:opacity-60">
                        {quickSending ? c.sending : c.altSubmit}
                      </button>
                    </div>
                  </form>
                ))}
                </div>
              <form onSubmit={pay} noValidate className="flex flex-col gap-6">
                <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
                  <label>Website<input tabIndex={-1} autoComplete="off" value={book.website} onChange={(e) => setB('website')(e.target.value)} /></label>
                </div>

                <fieldset className="flex flex-col gap-2 border-0 p-0 m-0">
                  <legend className="font-black text-sm tracking-[0.1em] uppercase mb-2">{c.qQty}</legend>
                  <div className="flex items-center gap-3">
                    <button type="button" aria-label="-" onClick={() => setB('qty')(Math.max(1, book.qty - 1))} disabled={book.qty <= 1} className="w-14 h-14 border-4 border-white font-black text-2xl disabled:opacity-40">−</button>
                    <span aria-live="polite" className="min-w-[3rem] text-center text-4xl font-black">{book.qty}</span>
                    <button type="button" aria-label="+" onClick={() => setB('qty')(Math.min(maxQty, book.qty + 1))} disabled={book.qty >= maxQty} className="w-14 h-14 border-4 border-white font-black text-2xl disabled:opacity-40">+</button>
                    {!voucher && <span className="font-bold">× {c.money(unitPrice)} {c.perPerson}</span>}
                  </div>
                  {invite && chosen?.invitePrice && <span className="font-bold text-bbq-yellow">{c.inviteApplied}</span>}
                  {!voucher && groupOn && (
                    <span className="font-bold text-bbq-yellow">
                      <s className="text-white/70 mr-2">{c.money(chosen!.price * book.qty)}</s>{c.groupApplied(c.money(groupSaving))}
                    </span>
                  )}
                </fieldset>

                <div className="flex flex-col gap-3">
                  {voucher ? (
                    <p className="m-0 font-bold text-bbq-yellow">
                      {c.vApplied(fmtGift(voucher))} {book.qty > 1 && c.vExtra(c.money(companionUnit))}{' '}
                      <button type="button" onClick={() => setVoucher(null)} className="underline underline-offset-4 text-white font-bold">{c.vRemove}</button>
                    </p>
                  ) : !voucherOpen ? (
                    <button type="button" onClick={() => setVoucherOpen(true)} className="self-start underline underline-offset-4 font-bold text-white/90">{c.vLink}</button>
                  ) : (
                    <div className="flex flex-wrap gap-3 items-stretch">
                      <input aria-label={c.vLink} className={`${inputCls} !w-auto flex-1 min-w-[12rem] uppercase tracking-widest`} type="text" placeholder="XXXX-XXXX" value={voucherInput} onChange={(e) => { setVoucherInput(e.target.value); setVoucherError(''); }} />
                      <button type="button" onClick={() => applyVoucher()} className="px-6 border-4 border-white text-white font-black uppercase tracking-wider text-sm hover:bg-white hover:text-bbq-black transition-colors">{c.vApply}</button>
                    </div>
                  )}
                  {voucherError && <p role="alert" className="m-0 font-bold text-bbq-yellow">{voucherError}</p>}
                </div>

                <label className="flex flex-col gap-2">
                  <span className="font-black text-sm tracking-[0.1em] uppercase">{c.lName}</span>
                  <input className={inputCls} type="text" autoComplete="name" placeholder={c.phName} value={book.name} onChange={(e) => setB('name')(e.target.value)} />
                </label>
                <div className="grid gap-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(15rem, 100%), 1fr))' }}>
                  <label className="flex flex-col gap-2">
                    <span className="font-black text-sm tracking-[0.1em] uppercase">{c.lEmail}</span>
                    <input className={inputCls} type="email" autoComplete="email" inputMode="email" placeholder="nome@email.pt" value={book.email} onChange={(e) => setB('email')(e.target.value)} />
                  </label>
                  <label className="flex flex-col gap-2">
                    <span className="font-black text-sm tracking-[0.1em] uppercase">{c.lPhone}</span>
                    <input className={inputCls} type="tel" autoComplete="tel" inputMode="tel" placeholder="912 345 678" value={book.phone} onChange={(e) => setB('phone')(e.target.value)} />
                  </label>
                </div>
                <label className="flex gap-3 items-start cursor-pointer leading-normal text-[0.9375rem]">
                  <input type="checkbox" checked={book.consent} onChange={(e) => setB('consent')(e.target.checked)} className="w-6 h-6 m-0 flex-none accent-[#f4b41a]" />
                  <span>{c.bookConsentBefore}<a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-bbq-yellow underline">{c.consentLink}</a>{c.bookConsentAfter}</span>
                </label>
                {bookError && <p role="alert" className="m-0 px-4 py-3 border-4 border-bbq-yellow font-bold leading-snug">{bookError}</p>}
                {payStage?.kind === 'book' ? (
                  <EmbeddedPay clientSecret={payStage.clientSecret} amount={c.money(payStage.amount)} lang={lang} email={book.email.trim()} phone={book.phone} labels={payLabels} onChange={() => setPayStage(null)} />
                ) : (
                  <>
                    <div className="flex flex-wrap items-center gap-4">
                      <Btn type="submit" disabled={paying} style={{ boxShadow: '4px 4px 0 0 #d91a2a' }}>{paying ? c.paying : total === 0 ? c.payFree : c.bookCta}</Btn>
                    </div>
                    {!EMBEDDED_PAY && <p className="m-0 text-sm leading-normal text-white/80">{c.payNote}</p>}
                  </>
                )}
              </form>
              </>
            )}

          </div>
        </section>
      )}

      {/* WAITING LIST: só quando não há datas à venda. Com datas abertas, a
          lista vive como link discreto dentro do bloco de compra. */}
      {editions !== null && !nextEdition && (
      <section id="reserva" ref={formRef} className="border-t-4 border-bbq-black scroll-mt-24">
        <div className="max-w-2xl mx-auto px-5 py-20 flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <Eyebrow>{c.formEyebrow}</Eyebrow>
            <H2>{c.formH2}</H2>
            <p className="m-0 text-[1.0625rem] leading-normal">{c.formP}</p>
          </div>

          {done ? (
            <>
              <div role="status" className="bg-bbq-yellow text-bbq-black border-4 border-bbq-cream p-8 flex flex-col gap-3" style={{ boxShadow: '8px 8px 0 0 #d91a2a' }}>
                <span className="text-3xl font-black uppercase tracking-tight">{done.duplicate ? c.doneTitle(done.firstName || '').replace(/, \.$/, '.') : c.doneListTitle}</span>
                <p className="m-0 text-lg leading-normal font-bold">
                  {done.duplicate ? c.doneDup : c.doneList}
                </p>
              </div>
              {/* Passo opcional: as perguntas que saíram do primeiro passo */}
              {!done.duplicate && done.inviteCode && (extraState === 'open' || extraState === 'sending') && (
                <div className="border-4 border-bbq-cream p-6 flex flex-col gap-5">
                  <div className="flex flex-col gap-1">
                    <span className="font-black uppercase text-xl leading-tight">{c.extraH}</span>
                    <span className="text-sm text-bbq-cream/80">{c.extraP}</span>
                  </div>
                  <Choice label={c.qExp} options={opts(LEVELS)} value={extra.exp} onChange={(v) => setExtra((x) => ({ ...x, exp: v }))} />
                  <Choice label={c.qMotive} options={opts(MOTIVES)} value={extra.motive} onChange={(v) => setExtra((x) => ({ ...x, motive: v }))} />
                  <label className="flex flex-col gap-2">
                    <span className="font-black text-sm tracking-[0.1em] uppercase">{c.qSource}</span>
                    <select className={`${inputCls} min-h-[64px] text-lg rounded-none`} value={extra.source} onChange={(e) => setExtra((x) => ({ ...x, source: e.target.value }))}>
                      <option value="">{c.pickOne}</option>
                      {SOURCES.map((o) => <option key={o.value} value={o.value}>{o[lang]}</option>)}
                    </select>
                  </label>
                  <div className="flex flex-wrap items-center gap-4">
                    <Btn onClick={sendExtra} disabled={extraState === 'sending'}>{extraState === 'sending' ? c.sending : c.extraSave}</Btn>
                    <button type="button" onClick={() => setExtraState('skipped')} className="font-bold underline underline-offset-4 text-bbq-cream/80">{c.extraSkip}</button>
                  </div>
                </div>
              )}
              {extraState === 'done' && <p role="status" className="m-0 font-bold text-bbq-yellow">{c.extraThanks}</p>}
              {renderShare()}
            </>
          ) : (
            <form onSubmit={submit} noValidate className="flex flex-col gap-6">
              {/* honeypot */}
              <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
                <label>Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set('website')(e.target.value)} /></label>
              </div>
              <label className="flex flex-col gap-2">
                <span className="font-black text-sm tracking-[0.1em] uppercase">{c.lEmail}</span>
                <input className={inputCls} type="email" autoComplete="email" inputMode="email" required placeholder="nome@email.pt" value={form.email} onChange={(e) => set('email')(e.target.value)} />
              </label>
              <label className="flex flex-col gap-2">
                <span className="font-black text-sm tracking-[0.1em] uppercase">{c.lNameOpt}</span>
                <input className={inputCls} type="text" autoComplete="name" placeholder={c.phName} value={form.name} onChange={(e) => set('name')(e.target.value)} />
              </label>
              <label className="flex flex-col gap-2">
                <span className="font-black text-sm tracking-[0.1em] uppercase">{c.lPhoneOpt}</span>
                <input className={inputCls} type="tel" autoComplete="tel" inputMode="tel" placeholder="912 345 678" value={form.phone} onChange={(e) => set('phone')(e.target.value)} />
              </label>
              <Choice label={c.qSlotOpt} options={opts(SLOTS)} value={form.slot} onChange={set('slot')} />
              <label className="flex gap-3 items-start cursor-pointer leading-normal text-[0.9375rem]">
                <input type="checkbox" checked={form.consent} onChange={(e) => set('consent')(e.target.checked)} className="w-6 h-6 m-0 flex-none accent-[#f4b41a]" />
                <span>{c.consentBefore}<a href="mailto:pitmasters@lisbonbbq.pt" className="text-bbq-yellow underline">pitmasters@lisbonbbq.pt</a>{c.consentMid}<a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-bbq-yellow underline">{c.consentLink}</a>{c.consentAfter}</span>
              </label>
              {error && <p role="alert" className="m-0 px-4 py-3 border-4 border-bbq-yellow font-bold leading-snug">{error}</p>}
              <div><Btn type="submit" disabled={sending}>{sending ? c.sending : c.submit}</Btn></div>
              <p className="m-0 text-sm leading-normal text-gray-400">{c.formNote}</p>
            </form>
          )}
        </div>
      </section>
      )}

      {/* CTA fixo no telemóvel */}
      {!done && !hideSticky && (
        <div className="md:hidden fixed left-0 right-0 bottom-0 z-40 px-3 pt-2 bg-bbq-black" style={{ paddingBottom: 'calc(8px + env(safe-area-inset-bottom, 0px))' }}>
          <button
            type="button"
            onClick={() => (nextEdition ? goForm('sticky') : goNotify('sticky'))}
            className="w-full bg-bbq-yellow text-bbq-black hover:bg-bbq-cream border-2 border-bbq-black shadow-hard-sm active:shadow-none font-black uppercase tracking-wider text-sm min-h-[44px] px-4 py-2 transition-colors"
          >
            {ctaLabel}
          </button>
        </div>
      )}
    </div>
  );
};

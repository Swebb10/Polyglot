import { catalogLanguages, catalogRows } from './contentCatalog'
import type { Dialogue } from './dialogueEngine'
import type { ListeningExercise } from './listeningEngine'
import type { PersonalLesson } from './personalEngine'

type Scene = { key: string; title: string; description: string; tip: string; rows: string }
// Columns: speaker, Spanish, German, Russian, French, Italian, Brazilian Portuguese.
const scenes: Scene[] = [
  {
    key: 'hotel',
    title: 'Llegar al hotel',
    description: 'Confirma tu reserva y la hora del desayuno.',
    tip: 'Escucha cómo se formulan las preguntas corteses y localiza las horas.',
    rows: `Recepción|Buenas tardes. ¿Tiene una reserva?|Guten Tag. Haben Sie eine Reservierung?|Добрый день. У вас есть бронь?|Bonjour. Avez-vous une réservation ?|Buongiorno. Ha una prenotazione?|Boa tarde. Tem uma reserva?
Cliente|Sí, a nombre de Alex.|Ja, auf den Namen Alex.|Да, на имя Алекс.|Oui, au nom d'Alex.|Sì, a nome Alex.|Sim, em nome de Alex.
Recepción|¿Para dos noches?|Für zwei Nächte?|На две ночи?|Pour deux nuits ?|Per due notti?|Para duas noites?
Cliente|Sí. ¿A qué hora es el desayuno?|Ja. Wann gibt es Frühstück?|Да. Во сколько завтрак?|Oui. À quelle heure est le petit-déjeuner ?|Sì. A che ora è la colazione?|Sim. A que horas é o café da manhã?
Recepción|De siete a diez.|Von sieben bis zehn Uhr.|С семи до десяти.|De sept heures à dix heures.|Dalle sette alle dieci.|Das sete às dez.
Cliente|Perfecto, muchas gracias.|Perfekt, vielen Dank.|Отлично, большое спасибо.|Parfait, merci beaucoup.|Perfetto, grazie mille.|Perfeito, muito obrigado.`,
  },
  {
    key: 'market',
    title: 'Fruta en el mercado',
    description: 'Compra fruta y pregunta por el pago.',
    tip: 'Observa las cantidades y la expresión para pagar con tarjeta.',
    rows: `Cliente|Buenos días. Quisiera dos manzanas.|Guten Morgen. Ich hätte gern zwei Äpfel.|Доброе утро. Мне, пожалуйста, два яблока.|Bonjour. Je voudrais deux pommes.|Buongiorno. Vorrei due mele.|Bom dia. Eu gostaria de duas maçãs.
Personal|¿Algo más?|Sonst noch etwas?|Что-нибудь ещё?|Autre chose ?|Altro?|Mais alguma coisa?
Cliente|Un kilo de plátanos, por favor.|Ein Kilo Bananen, bitte.|Килограмм бананов, пожалуйста.|Un kilo de bananes, s'il vous plaît.|Un chilo di banane, per favore.|Um quilo de bananas, por favor.
Personal|Aquí tiene.|Hier, bitte.|Вот, пожалуйста.|Voilà.|Ecco a Lei.|Aqui está.
Cliente|¿Puedo pagar con tarjeta?|Kann ich mit Karte bezahlen?|Можно заплатить картой?|Je peux payer par carte ?|Posso pagare con la carta?|Posso pagar com cartão?
Personal|Sí, claro.|Ja, natürlich.|Да, конечно.|Oui, bien sûr.|Sì, certo.|Sim, claro.`,
  },
  {
    key: 'plans',
    title: 'Un plan para el sábado',
    description: 'Propón una actividad y acuerda dónde quedar.',
    tip: 'Busca las expresiones de tiempo, lugar e invitación.',
    rows: `Alex|¿Qué haces el sábado?|Was machst du am Samstag?|Что ты делаешь в субботу?|Qu'est-ce que tu fais samedi ?|Che cosa fai sabato?|O que você vai fazer no sábado?
Sam|Por la mañana trabajo. Por la tarde estoy libre.|Am Vormittag arbeite ich. Am Nachmittag habe ich frei.|Утром я работаю. После обеда у меня свободное время.|Le matin, je travaille. L'après-midi, je suis libre.|La mattina lavoro. Il pomeriggio ho tempo libero.|De manhã eu trabalho. À tarde estou livre.
Alex|¿Quieres ir al parque?|Möchtest du in den Park gehen?|Хочешь пойти в парк?|Tu veux aller au parc ?|Vuoi andare al parco?|Você quer ir ao parque?
Sam|Sí. ¿A las cuatro?|Ja. Um vier Uhr?|Да. В четыре часа?|Oui. À quatre heures ?|Sì. Alle quattro?|Sim. Às quatro horas?
Alex|Perfecto. Nos vemos en la entrada.|Perfekt. Wir treffen uns am Eingang.|Отлично. Встретимся у входа.|Parfait. On se retrouve à l'entrée.|Perfetto. Ci vediamo all'ingresso.|Perfeito. A gente se encontra na entrada.
Sam|¡Hasta el sábado!|Bis Samstag!|До субботы!|À samedi !|A sabato!|Até sábado!`,
  },
  {
    key: 'directions',
    title: 'Buscar la biblioteca',
    description: 'Pide una dirección y comprueba si está lejos.',
    tip: 'Relaciona las indicaciones con un pequeño mapa que puedes dibujar.',
    rows: `Visitante|Disculpe. ¿Dónde está la biblioteca?|Entschuldigung. Wo ist die Bibliothek?|Извините. Где библиотека?|Excusez-moi. Où est la bibliothèque ?|Mi scusi. Dov'è la biblioteca?|Com licença. Onde fica a biblioteca?
Vecina|Siga recto y gire a la derecha.|Gehen Sie geradeaus und biegen Sie rechts ab.|Идите прямо и поверните направо.|Allez tout droit et tournez à droite.|Vada dritto e giri a destra.|Siga em frente e vire à direita.
Visitante|¿Está lejos?|Ist es weit?|Это далеко?|C'est loin ?|È lontano?|É longe?
Vecina|No, está a cinco minutos a pie.|Nein, fünf Minuten zu Fuß.|Нет, пять минут пешком.|Non, à cinq minutes à pied.|No, a cinque minuti a piedi.|Não, fica a cinco minutos a pé.
Visitante|¿Está cerca del supermercado?|Ist sie in der Nähe des Supermarkts?|Она рядом с супермаркетом?|Elle est près du supermarché ?|È vicino al supermercato?|Fica perto do supermercado?
Vecina|Sí, está enfrente.|Ja, sie ist gegenüber.|Да, она напротив.|Oui, elle est en face.|Sì, è di fronte.|Sim, fica em frente.`,
  },
]
function lines(rows: string, languageIndex: number) {
  return rows.split('\n').map((row) => {
    const [speaker, translation, ...texts] = row.split('|')
    return { speaker, translation, text: texts[languageIndex] }
  })
}
export const addedDialogues: Dialogue[] = catalogLanguages
  .slice(0, 5)
  .flatMap((languageId, index) =>
    scenes.map((scene) => ({
      id: `${languageId}-essentials-dialogue-${scene.key}`,
      languageId,
      title: scene.title,
      description: scene.description,
      tip: scene.tip,
      lines: lines(scene.rows, index),
    })),
  )

// Extra everyday situations, with Spanish meanings and all seven target languages.
const moreScenes: Scene[] = [
  {
    key: 'airport', title: 'En el aeropuerto', description: 'Encuentra la puerta y confirma la hora de embarque.', tip: 'Practica preguntas sobre puertas, horarios y retrasos.',
    rows: [
      `Viajera|¿Dónde está la puerta doce?|Wo ist Gate zwölf?|Где выход номер двенадцать?|Où est la porte douze ?|Dov'è il gate dodici?|Onde fica o portão doze?|On és la porta dotze?|十二号登机口在哪里？`,
      `Empleado|Al final del pasillo, a la izquierda.|Am Ende des Gangs, links.|В конце коридора, слева.|Au bout du couloir, à gauche.|In fondo al corridoio, a sinistra.|No fim do corredor, à esquerda.|Al final del passadís, a l'esquerra.|在走廊尽头左边。`,
      `Viajera|¿A qué hora empieza el embarque?|Wann beginnt das Boarding?|Во сколько начинается посадка?|À quelle heure commence l'embarquement ?|A che ora inizia l'imbarco?|A que horas começa o embarque?|A quina hora comença l'embarcament?|几点开始登机？`,
      `Empleado|A las diez y veinte.|Um zehn Uhr zwanzig.|В десять двадцать.|À dix heures vingt.|Alle dieci e venti.|Às dez e vinte.|A les deu i vint.|十点二十分。`,
      `Viajera|¿El vuelo sale a tiempo?|Fliegt der Flug pünktlich ab?|Рейс вылетает вовремя?|Le vol part-il à l'heure ?|Il volo parte in orario?|O voo sai no horário?|El vol surt a l'hora?|航班会准时起飞吗？`,
    ].join('\n'),
  },
  {
    key: 'pharmacy', title: 'En la farmacia', description: 'Describe un malestar leve y pide orientación sobre un producto.', tip: 'Observa cómo preguntar por síntomas y cómo usar un producto.',
    rows: [
      `Cliente|Me duele la garganta.|Mein Hals tut weh.|У меня болит горло.|J'ai mal à la gorge.|Mi fa male la gola.|Estou com dor de garganta.|Em fa mal la gola.|我喉咙痛。`,
      `Farmacéutica|¿Desde cuándo le duele?|Seit wann tut es Ihnen weh?|Как давно у вас болит?|Depuis quand avez-vous mal ?|Da quanto tempo le fa male?|Há quanto tempo está com dor?|Des de quan li fa mal?|疼了多久了？`,
      `Cliente|Desde ayer por la tarde.|Seit gestern Nachmittag.|Со вчерашнего дня, с вечера.|Depuis hier après-midi.|Da ieri pomeriggio.|Desde ontem à tarde.|Des d'ahir a la tarda.|从昨天下午开始。`,
      `Farmacéutica|¿Tiene fiebre o tos?|Haben Sie Fieber oder Husten?|У вас есть температура или кашель?|Avez-vous de la fièvre ou de la toux ?|Ha la febbre o la tosse?|Está com febre ou tosse?|Té febre o tos?|您发烧或咳嗽吗？`,
      `Cliente|No, solo me duele la garganta.|Nein, nur mein Hals tut weh.|Нет, только болит горло.|Non, j'ai seulement mal à la gorge.|No, mi fa male solo la gola.|Não, só estou com dor de garganta.|No, només em fa mal la gola.|没有，只是喉咙痛。`,
      `Farmacéutica|Le explico cómo usar estas pastillas.|Ich erkläre Ihnen, wie Sie diese Lutschtabletten nehmen.|Я объясню, как принимать эти таблетки для рассасывания.|Je vais vous expliquer comment prendre ces pastilles.|Le spiego come prendere queste pastiglie.|Vou explicar como usar estas pastilhas.|Li explicaré com prendre aquestes pastilles.|我来说明这些含片的用法。`,
    ].join('\n'),
  },
  {
    key: 'clothes', title: 'En una tienda de ropa', description: 'Pregunta por una talla, pruébate una prenda y decide si comprarla.', tip: 'Practica tallas, probadores y preguntas sobre precios.',
    rows: [
      `Cliente|Busco una chaqueta azul.|Ich suche eine blaue Jacke.|Я ищу синюю куртку.|Je cherche une veste bleue.|Cerco una giacca blu.|Estou procurando uma jaqueta azul.|Busco una jaqueta blava.|我在找一件蓝色夹克。`,
      `Dependiente|¿Qué talla necesita?|Welche Größe brauchen Sie?|Какой размер вам нужен?|Quelle taille vous faut-il ?|Che taglia le serve?|Qual tamanho você precisa?|Quina talla necessita?|您需要什么尺码？`,
      `Cliente|La mediana, por favor.|Die mittlere, bitte.|Средний, пожалуйста.|La taille moyenne, s'il vous plaît.|La taglia media, per favore.|O tamanho médio, por favor.|La talla mitjana, si us plau.|中码，谢谢。`,
      `Dependiente|El probador está al fondo.|Die Umkleidekabine ist hinten.|Примерочная в глубине магазина.|La cabine d'essayage est au fond.|Il camerino è in fondo.|O provador fica no fundo.|El provador és al fons.|试衣间在里面。`,
      `Cliente|Me queda bien. ¿Cuánto cuesta?|Sie passt mir gut. Wie viel kostet sie?|Она мне подходит. Сколько она стоит?|Elle me va bien. Combien coûte-t-elle ?|Mi sta bene. Quanto costa?|Ficou boa em mim. Quanto custa?|Em queda bé. Quant costa?|很合身。多少钱？`,
      `Dependiente|Cuesta treinta euros.|Sie kostet dreißig Euro.|Она стоит тридцать евро.|Elle coûte trente euros.|Costa trenta euro.|Custa trinta euros.|Val trenta euros.|三十欧元。`,
    ].join('\n'),
  },
  {
    key: 'restaurant', title: 'En un restaurante', description: 'Pide una mesa, consulta opciones y solicita la cuenta.', tip: 'Fíjate en las fórmulas corteses para pedir comida y pagar.',
    rows: [
      `Cliente|¿Tiene una mesa para dos?|Haben Sie einen Tisch für zwei?|У вас есть столик на двоих?|Avez-vous une table pour deux ?|Avete un tavolo per due?|Tem uma mesa para duas pessoas?|Té una taula per a dues persones?|有两个人的桌子吗？`,
      `Personal|Pueden sentarse junto a la ventana.|Sie können am Fenster sitzen.|Можете сесть у окна.|Vous pouvez vous installer près de la fenêtre.|Potete sedervi vicino alla finestra.|Vocês podem sentar perto da janela.|Poden seure al costat de la finestra.|可以坐在窗边。`,
      `Cliente|¿Hay algún plato vegetariano?|Gibt es ein vegetarisches Gericht?|У вас есть вегетарианское блюдо?|Y a-t-il un plat végétarien ?|C'è un piatto vegetariano?|Tem algum prato vegetariano?|Hi ha algun plat vegetarià?|有素食菜吗？`,
      `Personal|Sí, la sopa de verduras y la pasta.|Ja, die Gemüsesuppe und die Nudeln.|Да, овощной суп и паста.|Oui, la soupe de légumes et les pâtes.|Sì, la zuppa di verdure e la pasta.|Sim, a sopa de legumes e a massa.|Sí, la sopa de verdures i la pasta.|有蔬菜汤和意大利面。`,
      `Cliente|Tomaré la sopa, por favor.|Ich nehme die Suppe, bitte.|Я возьму суп, пожалуйста.|Je vais prendre la soupe, s'il vous plaît.|Prendo la zuppa, per favore.|Vou querer a sopa, por favor.|Prendré la sopa, si us plau.|请给我一份汤。`,
      `Cliente|¿Me trae la cuenta, por favor?|Könnten Sie mir bitte die Rechnung bringen?|Принесите, пожалуйста, счёт.|Vous pourriez m'apporter l'addition, s'il vous plaît ?|Potrebbe portarmi il conto, per favore?|Pode trazer a conta, por favor?|Em pot portar el compte, si us plau?|请给我账单，好吗？`,
    ].join('\n'),
  },
  {
    key: 'lost-item', title: 'Buscando un objeto perdido', description: 'Describe algo que olvidaste y pide ayuda para encontrarlo.', tip: 'Describe el color, el lugar y el momento en que perdiste el objeto.',
    rows: [
      `Visitante|Creo que olvidé mi mochila en el autobús.|Ich glaube, ich habe meinen Rucksack im Bus vergessen.|Кажется, я забыл(а) рюкзак в автобусе.|Je crois que j'ai oublié mon sac à dos dans le bus.|Credo di aver dimenticato lo zaino sull'autobus.|Acho que esqueci minha mochila no ônibus.|Crec que m'he deixat la motxilla a l'autobús.|我好像把背包忘在公交车上了。`,
      `Agente|¿Puede describirla?|Können Sie ihn beschreiben?|Можете описать его?|Pouvez-vous le décrire ?|Può descriverlo?|Pode descrevê-la?|La pot descriure?|您能描述一下吗？`,
      `Visitante|Es negra y tiene una etiqueta roja.|Sie ist schwarz und hat ein rotes Etikett.|Она чёрная, с красной биркой.|Elle est noire et porte une étiquette rouge.|È nera e ha un'etichetta rossa.|Ela é preta e tem uma etiqueta vermelha.|És negra i té una etiqueta vermella.|它是黑色的，有一个红色标签。`,
      `Agente|¿En qué línea iba?|Mit welcher Linie sind Sie gefahren?|На каком маршруте вы ехали?|Quelle ligne avez-vous prise ?|Che linea ha preso?|Em qual linha você estava?|En quina línia anava?|您坐的是几路车？`,
      `Visitante|En la línea cuatro, hace veinte minutos.|Mit der Linie vier, vor zwanzig Minuten.|На четвёртом маршруте, двадцать минут назад.|La ligne quatre, il y a vingt minutes.|Con la linea quattro, venti minuti fa.|Na linha quatro, há vinte minutos.|A la línia quatre, fa vint minuts.|大约二十分钟前坐的四路车。`,
      `Agente|Voy a llamar a objetos perdidos. Espere un momento.|Ich rufe beim Fundbüro an. Warten Sie bitte einen Moment.|Я позвоню в бюро находок. Подождите минуту.|Je vais appeler le service des objets trouvés. Un instant, s'il vous plaît.|Chiamo l'ufficio oggetti smarriti. Attenda un momento.|Vou ligar para o setor de achados e perdidos. Espere um instante.|Trucaré a objectes perduts. Esperi un moment, si us plau.|我给失物招领处打电话，请稍等。`,
    ].join('\n'),
  },
  {
    key: 'language-class', title: 'En la clase de idiomas', description: 'Pide que repitan algo y propone estudiar en grupo.', tip: 'Estas frases ayudan a seguir aprendiendo cuando no entiendes una palabra.',
    rows: [
      `Estudiante|No entendí la última palabra.|Ich habe das letzte Wort nicht verstanden.|Я не понял(а) последнее слово.|Je n'ai pas compris le dernier mot.|Non ho capito l'ultima parola.|Não entendi a última palavra.|No he entès l'última paraula.|我没听懂最后一个词。`,
      `Compañera|¿Quieres que la repita más despacio?|Soll ich es langsamer wiederholen?|Хочешь, я повторю его медленнее?|Tu veux que je le répète plus lentement ?|Vuoi che la ripeta più lentamente?|Quer que eu repita mais devagar?|Vols que la repeteixi més a poc a poc?|要我慢一点再说一遍吗？`,
      `Estudiante|Sí, por favor. ¿Qué significa?|Ja, bitte. Was bedeutet es?|Да, пожалуйста. Что это значит?|Oui, s'il te plaît. Qu'est-ce que cela signifie ?|Sì, per favore. Che cosa significa?|Sim, por favor. O que significa?|Sí, si us plau. Què vol dir?|好的，谢谢。它是什么意思？`,
      `Compañera|Significa practicar una habilidad.|Es bedeutet, eine Fähigkeit zu üben.|Это значит тренировать навык.|Cela signifie s'exercer à une compétence.|Significa esercitare un'abilità.|Significa praticar uma habilidade.|Vol dir practicar una habilitat.|意思是练习一项技能。`,
      `Estudiante|¿Estudiamos juntos después de clase?|Lernen wir nach dem Unterricht zusammen?|Позанимаемся вместе после урока?|On étudie ensemble après le cours ?|Studiamo insieme dopo la lezione?|Vamos estudar juntos depois da aula?|Estudiem junts després de classe?|下课后我们一起学习吗？`,
      `Compañera|Claro. Nos vemos en la biblioteca.|Gern. Wir sehen uns in der Bibliothek.|Конечно. Увидимся в библиотеке.|Bien sûr. On se retrouve à la bibliothèque.|Certo. Ci vediamo in biblioteca.|Claro. A gente se encontra na biblioteca.|I tant. Ens veiem a la biblioteca.|当然。我们在图书馆见。`,
    ].join('\n'),
  },
  {
    key: 'neighbor', title: 'Conociendo a un vecino', description: 'Preséntate y pregunta por lugares útiles del barrio.', tip: 'Una charla breve puede servir para practicar presentaciones y direcciones.',
    rows: [
      `Alex|Hola, soy Alex. Me acabo de mudar al tercero.|Hallo, ich bin Alex. Ich bin gerade in den dritten Stock gezogen.|Привет, я Алекс. Я только что переехал(а) на третий этаж.|Bonjour, je m'appelle Alex. Je viens d'emménager au troisième étage.|Ciao, sono Alex. Mi sono appena trasferito/a al terzo piano.|Olá, sou Alex. Acabei de me mudar para o terceiro andar.|Hola, soc l'Alex. M'acabo de mudar al tercer pis.|你好，我叫亚历克斯。我刚搬到三楼。`,
      `Vecina|¡Bienvenido! Yo vivo en el cuarto.|Willkommen! Ich wohne im vierten Stock.|Добро пожаловать! Я живу на четвёртом этаже.|Bienvenue ! J'habite au quatrième étage.|Benvenuto/a! Abito al quarto piano.|Bem-vindo/a! Eu moro no quarto andar.|Benvingut/da! Jo visc al quart pis.|欢迎！我住在四楼。`,
      `Alex|¿Hay una tienda de alimentos cerca?|Gibt es einen Lebensmittelladen in der Nähe?|Здесь поблизости есть продуктовый магазин?|Y a-t-il une épicerie près d'ici ?|C'è un negozio di alimentari qui vicino?|Tem um mercado aqui perto?|Hi ha una botiga d'alimentació a prop?|附近有食品店吗？`,
      `Vecina|Sí, junto a la parada del autobús.|Ja, neben der Bushaltestelle.|Да, рядом с автобусной остановкой.|Oui, à côté de l'arrêt de bus.|Sì, accanto alla fermata dell'autobus.|Sim, ao lado do ponto de ônibus.|Sí, al costat de la parada d'autobús.|有，在公交车站旁边。`,
      `Alex|¿Y hay un parque?|Und gibt es einen Park?|А парк есть?|Et y a-t-il un parc ?|E c'è un parco?|E tem um parque?|I hi ha un parc?|附近有公园吗？`,
      `Vecina|Hay uno pequeño al final de la calle.|Am Ende der Straße gibt es einen kleinen.|В конце улицы есть небольшой парк.|Il y en a un petit au bout de la rue.|Ce n'è uno piccolo in fondo alla strada.|Tem um pequeno no fim da rua.|N'hi ha un de petit al final del carrer.|街道尽头有一个小公园。`,
    ].join('\n'),
  },
]

export const extendedDialogues: Dialogue[] = catalogLanguages.flatMap((languageId, index) =>
  moreScenes.map((scene) => ({
    id: `${languageId}-practical-dialogue-${scene.key}`,
    languageId,
    title: scene.title,
    description: scene.description,
    tip: scene.tip,
    lines: lines(scene.rows, index),
  })),
)

type Question = ListeningExercise['questions'][number]
const listeningScenes: (Scene & { questions: Question[] })[] = [
  {
    key: 'meeting',
    title: '',
    description: '',
    tip: '',
    rows: `Alex|¿Cuándo es nuestra clase?|Wann ist unser Unterricht?|Когда у нас урок?|Quand est notre cours ?|Quando è la nostra lezione?|Quando é a nossa aula?
Sam|El martes a las seis.|Am Dienstag um sechs Uhr.|Во вторник в шесть часов.|Mardi à six heures.|Martedì alle sei.|Na terça-feira às seis horas.
Alex|¿En la biblioteca?|In der Bibliothek?|В библиотеке?|À la bibliothèque ?|In biblioteca?|Na biblioteca?
Sam|No, en la escuela, en la sala tres.|Nein, in der Schule, in Raum drei.|Нет, в школе, в кабинете номер три.|Non, à l'école, dans la salle trois.|No, a scuola, nell'aula tre.|Não, na escola, na sala três.`,
    questions: [
      {
        prompt: '¿Qué están organizando?',
        options: ['Una clase', 'Un viaje', 'Una compra'],
        correct: 0,
        evidence: 0,
        explanation: 'La primera persona pregunta cuándo es su clase.',
      },
      {
        prompt: '¿Qué día es?',
        options: ['Lunes', 'Martes', 'Jueves'],
        correct: 1,
        evidence: 1,
        explanation: 'La respuesta indica martes, a las seis.',
      },
      {
        prompt: '¿Dónde será?',
        options: ['En la biblioteca', 'En una cafetería', 'En la escuela'],
        correct: 2,
        evidence: 3,
        explanation: 'Se descarta la biblioteca y se especifica la escuela, sala tres.',
      },
    ],
  },
  {
    key: 'lunch',
    title: '',
    description: '',
    tip: '',
    rows: `Cliente|Quisiera una sopa, por favor.|Ich hätte gern eine Suppe, bitte.|Мне, пожалуйста, суп.|Je voudrais une soupe, s'il vous plaît.|Vorrei una zuppa, per favore.|Eu gostaria de uma sopa, por favor.
Personal|¿Y para beber?|Und zum Trinken?|А что будете пить?|Et comme boisson ?|E da bere?|E para beber?
Cliente|Agua, sin hielo.|Wasser, ohne Eis.|Воду без льда.|De l'eau, sans glaçons.|Acqua, senza ghiaccio.|Água, sem gelo.
Personal|¿Quiere pan también?|Möchten Sie auch Brot?|Хотите ещё хлеба?|Voulez-vous aussi du pain ?|Vuole anche del pane?|Quer pão também?
Cliente|Sí, gracias.|Ja, danke.|Да, спасибо.|Oui, merci.|Sì, grazie.|Sim, obrigado.`,
    questions: [
      {
        prompt: '¿Qué está haciendo la persona?',
        options: ['Pidiendo comida', 'Buscando una calle', 'Comprando ropa'],
        correct: 0,
        evidence: 0,
        explanation: 'La persona comienza pidiendo una sopa.',
      },
      {
        prompt: '¿Cómo quiere el agua?',
        options: ['Con hielo', 'Sin hielo', 'Caliente'],
        correct: 1,
        evidence: 2,
        explanation: 'Especifica que quiere agua sin hielo.',
      },
      {
        prompt: '¿Qué acepta al final?',
        options: ['Café', 'Un postre', 'Pan'],
        correct: 2,
        evidence: 4,
        explanation: 'Responde que sí a la oferta de pan de la intervención anterior.',
      },
    ],
  },
  {
    key: 'weather',
    title: '',
    description: '',
    tip: '',
    rows: `Alex|Hoy está lloviendo.|Heute regnet es.|Сегодня идёт дождь.|Il pleut aujourd'hui.|Oggi piove.|Hoje está chovendo.
Sam|Entonces nos quedamos en casa.|Dann bleiben wir zu Hause.|Тогда останемся дома.|Alors, on reste à la maison.|Allora restiamo a casa.|Então vamos ficar em casa.
Alex|¿Cocinamos juntos?|Kochen wir zusammen?|Приготовим еду вместе?|On cuisine ensemble ?|Cuciniamo insieme?|Vamos cozinhar juntos?
Sam|Sí. Tengo arroz y verduras.|Ja. Ich habe Reis und Gemüse.|Да. У меня есть рис и овощи.|Oui. J'ai du riz et des légumes.|Sì. Ho riso e verdure.|Sim. Eu tenho arroz e legumes.`,
    questions: [
      {
        prompt: '¿Qué tiempo hace?',
        options: ['Está nevando', 'Está lloviendo', 'Hace sol'],
        correct: 1,
        evidence: 0,
        explanation: 'La conversación comienza diciendo que hoy llueve.',
      },
      {
        prompt: '¿Dónde van a estar?',
        options: ['En el parque', 'En una tienda', 'En casa'],
        correct: 2,
        evidence: 1,
        explanation: 'Deciden quedarse en casa por el tiempo.',
      },
      {
        prompt: '¿Qué ingredientes tienen?',
        options: ['Arroz y verduras', 'Pan y queso', 'Pasta y carne'],
        correct: 0,
        evidence: 3,
        explanation: 'La última intervención menciona arroz y verduras.',
      },
    ],
  },
  {
    key: 'bag',
    title: '',
    description: '',
    tip: '',
    rows: `Cliente|Disculpe. Busco mi bolso.|Entschuldigung. Ich suche meine Tasche.|Извините. Я ищу свою сумку.|Excusez-moi. Je cherche mon sac.|Mi scusi. Cerco la mia borsa.|Com licença. Estou procurando minha bolsa.
Personal|¿De qué color es?|Welche Farbe hat sie?|Какого она цвета?|De quelle couleur est-il ?|Di che colore è?|De que cor ela é?
Cliente|Es azul. Tiene un libro dentro.|Sie ist blau. Darin ist ein Buch.|Она синяя. Внутри книга.|Il est bleu. Il y a un livre dedans.|È blu. Dentro c'è un libro.|Ela é azul. Tem um livro dentro.
Personal|¿Es este, al lado de la silla?|Ist es diese Tasche neben dem Stuhl?|Это сумка рядом со стулом?|C'est celui-ci, à côté de la chaise ?|È questa, accanto alla sedia?|É esta, ao lado da cadeira?
Cliente|¡Sí! Muchas gracias.|Ja! Vielen Dank.|Да! Большое спасибо.|Oui ! Merci beaucoup.|Sì! Grazie mille.|Sim! Muito obrigado.`,
    questions: [
      {
        prompt: '¿Qué busca la persona?',
        options: ['Su teléfono', 'Su bolso', 'Sus llaves'],
        correct: 1,
        evidence: 0,
        explanation: 'Dice que busca su bolso.',
      },
      {
        prompt: '¿De qué color es?',
        options: ['Rojo', 'Negro', 'Azul'],
        correct: 2,
        evidence: 2,
        explanation: 'Describe el bolso como azul, con un libro dentro.',
      },
      {
        prompt: '¿Dónde lo encuentra?',
        options: ['Al lado de la silla', 'Debajo de la mesa', 'En la calle'],
        correct: 0,
        evidence: 3,
        explanation: 'El personal señala el bolso junto a la silla y la persona lo confirma.',
      },
    ],
  },
]
export const addedListening: ListeningExercise[] = catalogLanguages.flatMap((languageId, index) =>
  listeningScenes.map((scene) => ({
    id: `${languageId}-essentials-listening-${scene.key}`,
    languageId,
    lines: lines(scene.rows, index),
    questions: scene.questions,
  })),
)

const personalTopics = [
  {
    key: 'identity',
    title: 'Así me presento',
    description: 'Nombre, procedencia y lugar donde vives.',
    keys: ['name', 'origin', 'live'],
    prompts: [
      'Di cómo te llamas; puedes inventar un nombre.',
      'Di de qué país eres.',
      'Describe dónde vives.',
    ],
    hints: [
      'Cambia Alex por tu nombre.',
      'Cambia México por tu país; fíjate en la preposición.',
      'Cambia la ciudad pequeña por el lugar donde vives.',
    ],
    challenge: 'Escribe una presentación de tres frases y léela en voz alta.',
  },
  {
    key: 'learning',
    title: 'Mis estudios y mi trabajo',
    description: 'Explica qué haces y en qué momento del día.',
    keys: ['study', 'work', 'bookread'],
    prompts: [
      '¿Con qué frecuencia estudias?',
      '¿En qué momento trabajas o estudias?',
      '¿Qué lees y cuándo?',
    ],
    hints: [
      'Cambia todos los días por la frecuencia que prefieras.',
      'Cambia por la mañana por otro momento del día.',
      'Cambia el libro o el momento de lectura.',
    ],
    challenge: 'Describe tus hábitos de estudio y trabajo en tres frases.',
  },
  {
    key: 'habits',
    title: 'Mis horarios',
    description: 'Desayuno, paseos y hora de dormir.',
    keys: ['breakfast', 'walk', 'sleep'],
    prompts: ['¿A qué hora desayunas?', '¿Adónde vas a pie?', '¿A qué hora te acuestas?'],
    hints: [
      'Sustituye las siete por tu hora.',
      'Sustituye el parque por otro lugar.',
      'Sustituye las diez por tu hora.',
    ],
    challenge: 'Cuenta un día normal usando tus propias horas y lugares.',
  },
  {
    key: 'leisure',
    title: 'Mi tiempo libre',
    description: 'Habla de gustos y organiza un plan.',
    keys: ['like', 'weekend', 'invite'],
    prompts: [
      '¿Qué te gusta hacer?',
      '¿Qué haces los sábados?',
      'Invita a alguien a una actividad.',
    ],
    hints: [
      'Sustituye cocinar por otra actividad.',
      'Sustituye jugar al fútbol por tu actividad.',
      'Sustituye pasear por una actividad compartida.',
    ],
    challenge: 'Cuenta dos aficiones y termina con una invitación.',
  },
  {
    key: 'travel',
    title: 'Mi próximo viaje',
    description: 'Prepara lo que dirías al llegar a un hotel.',
    keys: ['reservation', 'room', 'wifi'],
    prompts: [
      'Indica que tienes una reserva.',
      'Pide una habitación para el número de noches que necesites.',
      'Pregunta por la contraseña del wifi.',
    ],
    hints: [
      'Puedes añadir tu nombre después de indicar la reserva.',
      'Cambia dos noches por la duración de tu viaje.',
      'Practica la pregunta tal cual: la contraseña es el dato que necesitas conocer.',
    ],
    challenge: 'Escribe tu intervención al llegar a un hotel. Usa datos reales o inventados.',
  },
]
export const addedPersonal: PersonalLesson[] = catalogLanguages.flatMap((languageId, index) =>
  personalTopics.map((topic) => {
    const examples = topic.keys.map((key) => catalogRows.find((row) => row.key === key)!)
    return {
      id: `${languageId}-essentials-personal-${topic.key}`,
      languageId,
      title: topic.title,
      description: topic.description,
      model: examples[0].texts[index],
      translation: examples[0].translation,
      pattern:
        'Parte del modelo y cambia los datos indicados en cada pista. Conserva las palabras que no necesitas modificar.',
      tasks: examples.map((row, i) => ({
        prompt: topic.prompts[i],
        hint: topic.hints[i],
        hintLanguage: 'es',
        example: row.texts[index],
        meaning: row.translation,
      })),
      challenge: topic.challenge,
      review:
        'Comprueba que tus frases expresan lo que querías decir. Compara el orden de las palabras con los modelos y léelas en voz alta. Esta revisión es una autoevaluación.',
    }
  }),
)

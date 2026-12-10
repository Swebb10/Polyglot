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

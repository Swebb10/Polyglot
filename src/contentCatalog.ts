// Authored beginner material. Row keys are permanent: saved cards refer to them.
// Columns: key | Spanish | German | Russian | French | Italian | Brazilian Portuguese | Catalan | Mandarin Chinese.
export const catalogLanguages = ['de', 'ru', 'fr', 'it', 'pt-BR', 'ca', 'zh-CN'] as const
const rows = `hello|Hola.|Hallo!|Привет!|Salut !|Ciao!|Olá!
morning|Buenos días.|Guten Morgen!|Доброе утро!|Bonjour !|Buongiorno!|Bom dia!
evening|Buenas noches. (saludo)|Guten Abend!|Добрый вечер!|Bonsoir !|Buonasera!|Boa noite!
bye|Hasta mañana.|Bis morgen!|До завтра!|À demain !|A domani!|Até amanhã!
thanks|Muchas gracias.|Vielen Dank!|Большое спасибо!|Merci beaucoup !|Grazie mille!|Muito obrigado!
please|Por favor.|Bitte.|Пожалуйста.|S'il vous plaît.|Per favore.|Por favor.
sorry|Disculpe.|Entschuldigung.|Извините.|Excusez-moi.|Mi scusi.|Com licença.
name|Me llamo Alex.|Ich heiße Alex.|Меня зовут Алекс.|Je m'appelle Alex.|Mi chiamo Alex.|Eu me chamo Alex.
origin|Soy de México.|Ich komme aus Mexiko.|Я из Мексики.|Je viens du Mexique.|Vengo dal Messico.|Eu sou do México.
live|Vivo en una ciudad pequeña.|Ich wohne in einer kleinen Stadt.|Я живу в маленьком городе.|J'habite dans une petite ville.|Abito in una piccola città.|Eu moro em uma cidade pequena.
age|Tengo veinte años.|Ich bin zwanzig Jahre alt.|Мне двадцать лет.|J'ai vingt ans.|Ho vent'anni.|Eu tenho vinte anos.
how|¿Cómo estás?|Wie geht es dir?|Как у тебя дела?|Comment vas-tu ?|Come stai?|Como você está?
fine|Estoy bien, gracias.|Mir geht es gut, danke.|У меня всё хорошо, спасибо.|Je vais bien, merci.|Sto bene, grazie.|Estou bem, obrigado.
speak|Hablo un poco de español.|Ich spreche ein bisschen Spanisch.|Я немного говорю по-испански.|Je parle un peu espagnol.|Parlo un po' di spagnolo.|Eu falo um pouco de espanhol.
slow|Hable más despacio, por favor.|Sprechen Sie bitte langsamer.|Говорите медленнее, пожалуйста.|Parlez plus lentement, s'il vous plaît.|Parli più lentamente, per favore.|Fale mais devagar, por favor.
understand|No entiendo esta palabra.|Ich verstehe dieses Wort nicht.|Я не понимаю это слово.|Je ne comprends pas ce mot.|Non capisco questa parola.|Eu não entendo esta palavra.
meaning|¿Qué significa esta palabra?|Was bedeutet dieses Wort?|Что значит это слово?|Que signifie ce mot ?|Che cosa significa questa parola?|O que significa esta palavra?
write|¿Puede escribirlo, por favor?|Können Sie das bitte aufschreiben?|Вы можете это написать, пожалуйста?|Pouvez-vous l'écrire, s'il vous plaît ?|Può scriverlo, per favore?|Pode escrever isso, por favor?
study|Estudio todos los días.|Ich lerne jeden Tag.|Я учусь каждый день.|J'étudie tous les jours.|Studio ogni giorno.|Eu estudo todos os dias.
bookread|Leo un libro por la noche.|Ich lese abends ein Buch.|Вечером я читаю книгу.|Je lis un livre le soir.|La sera leggo un libro.|Eu leio um livro à noite.
work|Trabajo por la mañana.|Ich arbeite morgens.|Я работаю утром.|Je travaille le matin.|Lavoro la mattina.|Eu trabalho de manhã.
breakfast|Desayuno a las siete.|Ich frühstücke um sieben Uhr.|Я завтракаю в семь часов.|Je prends le petit-déjeuner à sept heures.|Faccio colazione alle sette.|Eu tomo café da manhã às sete horas.
sleep|Me acuesto a las diez.|Ich gehe um zehn Uhr ins Bett.|Я ложусь спать в десять часов.|Je me couche à dix heures.|Vado a letto alle dieci.|Eu vou dormir às dez horas.
walk|Camino al parque.|Ich gehe zu Fuß zum Park.|Я иду пешком в парк.|Je vais au parc à pied.|Vado al parco a piedi.|Eu vou a pé ao parque.
like|Me gusta cocinar.|Ich koche gern.|Мне нравится готовить.|J'aime cuisiner.|Mi piace cucinare.|Eu gosto de cozinhar.
weekend|Los sábados juego al fútbol.|Samstags spiele ich Fußball.|По субботам я играю в футбол.|Le samedi, je joue au football.|Il sabato gioco a calcio.|Aos sábados, eu jogo futebol.
friend|Voy al cine con un amigo.|Ich gehe mit einem Freund ins Kino.|Я иду в кино с другом.|Je vais au cinéma avec un ami.|Vado al cinema con un amico.|Eu vou ao cinema com um amigo.
invite|¿Quieres pasear conmigo?|Möchtest du mit mir spazieren gehen?|Хочешь погулять со мной?|Tu veux te promener avec moi ?|Vuoi fare una passeggiata con me?|Você quer passear comigo?
hungry|Tengo hambre.|Ich habe Hunger.|Я хочу есть.|J'ai faim.|Ho fame.|Estou com fome.
thirsty|Tengo sed.|Ich habe Durst.|Я хочу пить.|J'ai soif.|Ho sete.|Estou com sede.
water|Un vaso de agua, por favor.|Ein Glas Wasser, bitte.|Стакан воды, пожалуйста.|Un verre d'eau, s'il vous plaît.|Un bicchiere d'acqua, per favore.|Um copo de água, por favor.
menu|El menú, por favor.|Die Speisekarte, bitte.|Меню, пожалуйста.|La carte, s'il vous plaît.|Il menù, per favore.|O cardápio, por favor.
bill|La cuenta, por favor.|Die Rechnung, bitte.|Счёт, пожалуйста.|L'addition, s'il vous plaît.|Il conto, per favore.|A conta, por favor.
nomilk|Sin leche, por favor.|Ohne Milch, bitte.|Без молока, пожалуйста.|Sans lait, s'il vous plaît.|Senza latte, per favore.|Sem leite, por favor.
vegetables|Me gustan las verduras.|Ich mag Gemüse.|Мне нравятся овощи.|J'aime les légumes.|Mi piacciono le verdure.|Eu gosto de legumes.
card|¿Puedo pagar con tarjeta?|Kann ich mit Karte bezahlen?|Можно заплатить картой?|Je peux payer par carte ?|Posso pagare con la carta?|Posso pagar com cartão?
expensive|Es demasiado caro.|Das ist zu teuer.|Это слишком дорого.|C'est trop cher.|È troppo caro.|É caro demais.
open|¿A qué hora abre la tienda?|Wann öffnet das Geschäft?|Во сколько открывается магазин?|À quelle heure le magasin ouvre-t-il ?|A che ora apre il negozio?|A que horas a loja abre?
ticket|Un billete a Berlín, por favor.|Eine Fahrkarte nach Berlin, bitte.|Один билет до Берлина, пожалуйста.|Un billet pour Berlin, s'il vous plaît.|Un biglietto per Berlino, per favore.|Uma passagem para Berlim, por favor.
toilet|¿Dónde está el baño?|Wo ist die Toilette?|Где туалет?|Où sont les toilettes ?|Dov'è il bagno?|Onde fica o banheiro?
left|Gire a la izquierda.|Biegen Sie links ab.|Поверните налево.|Tournez à gauche.|Giri a sinistra.|Vire à esquerda.
right|Gire a la derecha.|Biegen Sie rechts ab.|Поверните направо.|Tournez à droite.|Giri a destra.|Vire à direita.
straight|Siga todo recto.|Gehen Sie geradeaus.|Идите прямо.|Allez tout droit.|Vada sempre dritto.|Siga em frente.
reservation|Tengo una reserva.|Ich habe eine Reservierung.|У меня есть бронь.|J'ai une réservation.|Ho una prenotazione.|Eu tenho uma reserva.
room|Una habitación para dos noches.|Ein Zimmer für zwei Nächte.|Номер на две ночи.|Une chambre pour deux nuits.|Una camera per due notti.|Um quarto por duas noites.
wifi|¿Cuál es la contraseña del wifi?|Wie lautet das WLAN-Passwort?|Какой пароль от вайфая?|Quel est le mot de passe du Wi-Fi ?|Qual è la password del Wi-Fi?|Qual é a senha do Wi-Fi?
sun|Hoy hace sol.|Heute scheint die Sonne.|Сегодня солнечно.|Il y a du soleil aujourd'hui.|Oggi c'è il sole.|Hoje está ensolarado.
rain|Mañana va a llover.|Morgen wird es regnen.|Завтра будет дождь.|Il va pleuvoir demain.|Domani pioverà.|Amanhã vai chover.
cold|Tengo frío.|Mir ist kalt.|Мне холодно.|J'ai froid.|Ho freddo.|Estou com frio.
help|Necesito ayuda.|Ich brauche Hilfe.|Мне нужна помощь.|J'ai besoin d'aide.|Ho bisogno di aiuto.|Eu preciso de ajuda.
w-house|la casa|das Haus|дом|la maison|la casa|a casa
w-room|la habitación|das Zimmer|комната|la chambre|la stanza|o quarto
w-table|la mesa|der Tisch|стол|la table|il tavolo|a mesa
w-chair|la silla|der Stuhl|стул|la chaise|la sedia|a cadeira
w-door|la puerta|die Tür|дверь|la porte|la porta|a porta
w-window|la ventana|das Fenster|окно|la fenêtre|la finestra|a janela
w-book|el libro|das Buch|книга|le livre|il libro|o livro
w-phone|el teléfono|das Telefon|телефон|le téléphone|il telefono|o telefone
w-water|el agua|das Wasser|вода|l'eau|l'acqua|a água
w-bread|el pan|das Brot|хлеб|le pain|il pane|o pão
w-apple|la manzana|der Apfel|яблоко|la pomme|la mela|a maçã
w-milk|la leche|die Milch|молоко|le lait|il latte|o leite
w-coffee|el café|der Kaffee|кофе|le café|il caffè|o café
w-tea|el té|der Tee|чай|le thé|il tè|o chá
w-station|la estación de tren|der Bahnhof|вокзал|la gare|la stazione|a estação de trem
w-street|la calle|die Straße|улица|la rue|la strada|a rua
w-city|la ciudad|die Stadt|город|la ville|la città|a cidade
w-friend|el amigo|der Freund|друг|l'ami|l'amico|o amigo
w-time|el tiempo (disponible)|die Zeit|время|le temps|il tempo|o tempo
w-day|el día|der Tag|день|le jour|il giorno|o dia
w-today|hoy|heute|сегодня|aujourd'hui|oggi|hoje
w-tomorrow|mañana (día siguiente)|morgen|завтра|demain|domani|amanhã
w-small|pequeño|klein|маленький|petit|piccolo|pequeno
w-big|grande|groß|большой|grand|grande|grande
w-learn|aprender|lernen|учиться|apprendre|imparare|aprender||
repeat|¿Puedes repetirlo, por favor?|Kannst du das bitte wiederholen?|Повтори, пожалуйста.|Tu peux répéter, s'il te plaît ?|Puoi ripeterlo, per favore?|Pode repetir, por favor?|Ho pots repetir, si us plau?|请再说一遍，好吗？
slowplease|Más despacio, por favor.|Bitte langsamer.|Помедленнее, пожалуйста.|Plus lentement, s'il vous plaît.|Più lentamente, per favore.|Mais devagar, por favor.|Més a poc a poc, si us plau.|请说慢一点。
wherefrom|¿De dónde eres?|Woher kommst du?|Откуда ты?|D'où viens-tu ?|Di dove sei?|De onde você é?|D'on ets?|你从哪里来？
whatdo|¿A qué te dedicas?|Was machst du beruflich?|Кем ты работаешь?|Qu'est-ce que tu fais dans la vie ?|Che lavoro fai?|O que você faz da vida?|A què et dediques?|你做什么工作？
myhobby|En mi tiempo libre, me gusta leer.|In meiner Freizeit lese ich gern.|В свободное время я люблю читать.|Pendant mon temps libre, j'aime lire.|Nel tempo libero mi piace leggere.|No meu tempo livre, gosto de ler.|En el meu temps lliure, m'agrada llegir.|我空闲的时候喜欢看书。
needtime|Hoy no tengo mucho tiempo.|Heute habe ich nicht viel Zeit.|Сегодня у меня мало времени.|Je n'ai pas beaucoup de temps aujourd'hui.|Oggi non ho molto tempo.|Hoje não tenho muito tempo.|Avui no tinc gaire temps.|我今天没有太多时间。
meetwhen|¿Cuándo nos vemos?|Wann treffen wir uns?|Когда мы встретимся?|Quand est-ce qu'on se retrouve ?|Quando ci vediamo?|Quando a gente se encontra?|Quan ens veiem?|我们什么时候见面？
meetplace|Nos vemos delante de la estación.|Wir treffen uns vor dem Bahnhof.|Встретимся перед вокзалом.|On se retrouve devant la gare.|Ci vediamo davanti alla stazione.|A gente se encontra em frente à estação.|Ens veiem davant de l'estació.|我们在车站前面见。
train|¿A qué hora sale el tren?|Wann fährt der Zug ab?|Во сколько отправляется поезд?|À quelle heure part le train ?|A che ora parte il treno?|A que horas o trem parte?|A quina hora surt el tren?|火车几点出发？
platform|¿De qué andén sale?|Von welchem Gleis fährt er ab?|С какой платформы он отправляется?|De quel quai part-il ?|Da quale binario parte?|De qual plataforma ele sai?|De quina via surt?|从几号站台出发？
checkin|Quisiera hacer el registro de entrada.|Ich möchte einchecken.|Я хотел(а) бы зарегистрироваться.|Je voudrais m'enregistrer.|Vorrei fare il check-in.|Gostaria de fazer o check-in.|Voldria fer el registre d'entrada.|我想办理入住。
keyplease|¿Me da la llave, por favor?|Könnte ich bitte den Schlüssel haben?|Можно мне ключ, пожалуйста?|Je peux avoir la clé, s'il vous plaît ?|Posso avere la chiave, per favore?|Pode me dar a chave, por favor?|Em pot donar la clau, si us plau?|请给我钥匙，好吗？
allergy|Soy alérgico a los cacahuetes.|Ich bin allergisch gegen Erdnüsse.|У меня аллергия на арахис.|Je suis allergique aux cacahuètes.|Sono allergico alle arachidi.|Tenho alergia a amendoim.|Soc al·lèrgic als cacauets.|我对花生过敏。
vegetarian|¿Tiene una opción vegetariana?|Haben Sie eine vegetarische Option?|У вас есть вегетарианское блюдо?|Avez-vous un plat végétarien ?|Avete un piatto vegetariano?|Tem uma opção vegetariana?|Teniu alguna opció vegetariana?|有素食选择吗？
weather|¿Qué tiempo hará mañana?|Wie wird das Wetter morgen?|Какая завтра будет погода?|Quel temps fera-t-il demain ?|Che tempo farà domani?|Como estará o tempo amanhã?|Quin temps farà demà?|明天天气怎么样？
umbrella|Voy a llevar un paraguas.|Ich nehme einen Regenschirm mit.|Я возьму зонт.|Je vais prendre un parapluie.|Porterò un ombrello.|Vou levar um guarda-chuva.|Agafaré un paraigua.|我要带一把伞。
calllater|Te llamo más tarde.|Ich rufe dich später an.|Я позвоню тебе позже.|Je t'appelle plus tard.|Ti chiamo più tardi.|Te ligo mais tarde.|Et truco més tard.|我晚点给你打电话。
message|Te mando un mensaje esta tarde.|Ich schreibe dir heute Nachmittag eine Nachricht.|Я напишу тебе сегодня днём.|Je t'envoie un message cet après-midi.|Ti mando un messaggio questo pomeriggio.|Vou te mandar uma mensagem hoje à tarde.|T'enviaré un missatge aquesta tarda.|我今天下午给你发消息。
thankhelp|Gracias por ayudarme.|Danke, dass du mir hilfst.|Спасибо, что помогаешь мне.|Merci de m'aider.|Grazie per avermi aiutato.|Obrigado por me ajudar.|Gràcies per ajudar-me.|谢谢你帮我。
ready|Estoy listo para empezar.|Ich bin bereit anzufangen.|Я готов(а) начать.|Je suis prêt à commencer.|Sono pronto a cominciare.|Estou pronto para começar.|Estic a punt per començar.|我准备好开始了。
w-family|la familia|die Familie|семья|la famille|la famiglia|a família|la família|家庭
w-school|la escuela|die Schule|школа|l'école|la scuola|a escola|l'escola|学校
w-train|el tren|der Zug|поезд|le train|il treno|o trem|el tren|火车
w-car|el coche|das Auto|машина|la voiture|l'auto|o carro|el cotxe|汽车
w-bus|el autobús|der Bus|автобус|le bus|l'autobus|o ônibus|l'autobús|公交车
w-market|el mercado|der Markt|рынок|le marché|il mercato|o mercado|el mercat|市场
w-fruit|la fruta|das Obst|фрукты|les fruits|la frutta|a fruta|la fruita|水果
w-breakfast|el desayuno|das Frühstück|завтрак|le petit-déjeuner|la colazione|o café da manhã|l'esmorzar|早餐
w-familyfriend|la familia (personas)|die Familie|родственники|la famille|la famiglia|a família|la família|家人
w-language|el idioma|die Sprache|язык|la langue|la lingua|o idioma|la llengua|语言
w-work|el trabajo|die Arbeit|работа|le travail|il lavoro|o trabalho|la feina|工作
w-money|el dinero|das Geld|деньги|l'argent|il denaro|o dinheiro|els diners|钱
w-key|la llave|der Schlüssel|ключ|la clé|la chiave|a chave|la clau|钥匙
w-clothes|la ropa|die Kleidung|одежда|les vêtements|i vestiti|a roupa|la roba|衣服
w-food|la comida|das Essen|еда|la nourriture|il cibo|a comida|el menjar|食物
w-night|la noche|die Nacht|ночь|la nuit|la notte|a noite|la nit|晚上
w-morning|la mañana|der Morgen|утро|le matin|la mattina|a manhã|el matí|早上
w-name|el nombre|der Name|имя|le nom|il nome|o nome|el nom|名字
w-question|la pregunta|die Frage|вопрос|la question|la domanda|a pergunta|la pregunta|问题
w-answer|la respuesta|die Antwort|ответ|la réponse|la risposta|a resposta|la resposta|回答`

const topics = [
  'Saludos',
  'Presentaciones',
  'Aprendizaje',
  'Rutina',
  'Tiempo libre',
  'Comida',
  'Compras',
  'Viajes',
  'Tiempo y ayuda',
]
function topic(index: number) {
  return topics[
    index < 7
      ? 0
      : index < 14
        ? 1
        : index < 20
          ? 2
          : index < 24
            ? 3
            : index < 28
              ? 4
              : index < 35
                ? 5
                : index < 38
                  ? 6
                  : index < 46
                    ? 7
                    : 8
  ]
}
export const catalogRows = rows.split('\n').map((row) => {
  const [key, translation, ...texts] = row.split('|')
  return { key, translation, texts }
})
const languageNotes: Record<string, string> = {
  de: 'En sustantivos, aprende también el artículo y conserva la mayúscula inicial.',
  ru: 'El ruso no usa artículos. Lee el alfabeto cirílico y escucha la palabra; su forma puede cambiar en una frase.',
  fr: 'Aprende el artículo junto al sustantivo; l’ se usa ante vocal y puede ser masculino o femenino.',
  it: 'Aprende el artículo junto al sustantivo; l’ se usa ante vocal y puede ser masculino o femenino.',
  'pt-BR': 'Portugués de Brasil. Aprende también el artículo: o o a.',
  ca: 'El catalán tiene variación regional; este material usa formas generales del catalán central.',
  'zh-CN': 'Mandarín con caracteres simplificados y pinyin en contexto cuando es útil.',
}
const specialNotes: Record<string, string> = {
  'pt-BR-thanks': 'Quien habla suele decir obrigado si es hombre y obrigada si es mujer.',
  'pt-BR-fine': 'Puedes cambiar obrigado por obrigada según quien habla.',
  'fr-please': 'La forma con vous es cortés; con alguien cercano se usa s’il te plaît.',
  friend: 'El ejemplo usa amigo en masculino. Adapta la forma si hablas de una amiga.',
  evening:
    'Saludo al llegar por la tarde-noche; no es necesariamente la despedida antes de dormir.',
}
export const catalogPhrases = catalogLanguages.flatMap((languageId, languageIndex) =>
  catalogRows
    .filter((row) => !!row.texts[languageIndex])
    .map((row, index) => ({
      id: `${languageId}-essentials-${row.key}`,
      languageId,
      text: row.texts[languageIndex] || '',
      translation: row.translation,
      tags: row.key.startsWith('w-') ? ['Vocabulario', 'Palabra'] : [topic(index), 'Frase'],
      context: row.key.startsWith('w-')
        ? languageNotes[languageId]
        : (specialNotes[`${languageId}-${row.key}`] ??
          specialNotes[row.key] ??
          `Práctica inicial: ${topic(index).toLowerCase()}. Escucha, repite y adapta la frase a una situación propia.`),
      source: 'starter' as const,
      createdAt: '2026-10-10T00:00:00.000Z',
      archived: false,
    })),
)

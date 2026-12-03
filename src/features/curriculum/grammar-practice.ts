import topicQuestions from "./grammar-topic-questions.json" with { type: "json" };

export type GrammarQuestion = readonly [prompt: string, answer: string, firstDistractor: string, ...moreDistractors: string[]];
export type GrammarQuizId = "fill-blank" | "choose-answer" | "fix-mistake" | "grammar-sort";
export type GrammarPhrase = readonly [word: string, sentence: string, clue: string];
export type GrammarPractice = Readonly<Record<GrammarQuizId, readonly GrammarQuestion[]> & {
  phrases: readonly GrammarPhrase[];
}>;

// The activities follow each unit's english_grammar rows and use its vocabulary.
const sections: Readonly<Record<string, GrammarPractice>> = {
  "english-2-b1-s01": {
    phrases: [
      ["badminton", "I play badminton", "Juego al bádminton."],
      ["helmet", "Have you got a helmet?", "¿Tienes casco?"],
      ["hockey", "I don't play hockey", "No juego al hockey."],
      ["racket", "Can I use your racket?", "¿Puedo usar tu raqueta?"],
      ["swimming", "I go swimming", "Voy a nadar."],
      ["bat", "I have got a bat", "Tengo un bate."],
      ["basketball", "Do you play basketball?", "¿Juegas al baloncesto?"],
      ["gloves", "I haven't got gloves", "No tengo guantes."],
      ["table tennis", "She plays table tennis", "Ella juega al tenis de mesa."],
      ["cycling", "Do you go cycling?", "¿Sales en bici?"],
      ["skateboarding", "Can I go skateboarding?", "¿Puedo ir a hacer skate?"],
      ["knee pads", "Have you got knee pads?", "¿Tienes rodilleras?"],
    ],
    "fill-blank": [
      ["I ___ play hockey.", "don't", "doesn't", "am not"],
      ["I ___ swimming.", "go", "play", "plays"],
      ["I ___ got a racket.", "have", "has", "am"],
      ["___ you play badminton?", "Do", "Does", "Are"],
      ["She ___ table tennis.", "plays", "play", "playing"],
      ["We go ___ after school.", "cycling", "cycle", "cycles"],
      ["I ___ got gloves. Can I borrow yours?", "haven't", "hasn't", "don't"],
      ["___ you got knee pads?", "Have", "Has", "Do"],
      ["I can ___ basketball.", "play", "plays", "playing"],
      ["Can I ___ your bat, please?", "use", "uses", "using"],
      ["Can I ___ swimming with you?", "go", "goes", "going"],
      ["I can't ___ my helmet. Can you help me?", "find", "finds", "finding"],
    ],
    "choose-answer": [
      ["Have you got a helmet?", "Yes, I have.", "Yes, I do.", "Yes, I am."],
      ["Can I play football?", "Yes, you can.", "Yes, you do.", "Yes, you are."],
      ["Do you play badminton?", "Yes, I do.", "Yes, I have.", "Yes, I am."],
      ["Can I use your racket, please?", "Sorry, you can't.", "Sorry, you don't.", "Sorry, you haven't."],
      ["What do you do after school?", "I go cycling.", "I play cycling.", "I go cycle."],
      ["Have you got any elbow pads?", "No, I haven't.", "No, I don't.", "No, I'm not."],
    ],
    "fix-mistake": [
      ["She [play] tennis every Saturday.", "plays", "playing", "play"],
      ["[Does] you play football?", "Do", "Are", "Does"],
      ["I [play] swimming after school.", "go", "goes", "play"],
      ["I [has] got a bat.", "have", "am", "has"],
      ["[Has] you got gloves?", "Have", "Do", "Has"],
      ["Can I [using] your racket, please?", "use", "uses", "using"],
    ],
    "grammar-sort": [
      ["badminton", "Play", "Go"],
      ["swimming", "Go", "Play"],
      ["hockey", "Play", "Go"],
      ["cycling", "Go", "Play"],
      ["table tennis", "Play", "Go"],
      ["skateboarding", "Go", "Play"],
      ["basketball", "Play", "Go"],
      ["tennis", "Play", "Go"],
    ],
  },
  "english-2-b1-s02": {
    phrases: [
      ["read a book", "I am reading a book", "Estoy leyendo un libro."],
      ["fly a kite", "Are you flying a kite?", "¿Estás volando una cometa?"],
      ["ride a bike", "I like riding my bike", "Me gusta montar en bici."],
      ["plant flowers", "Do you like planting flowers?", "¿Te gusta plantar flores?"],
      ["have a picnic", "What about having a picnic?", "¿Y si hacemos un pícnic?"],
      ["winter", "It is snowy in winter", "Nieva en invierno."],
    ],
    "fix-mistake": [
      ["I [is] reading a book.", "am", "are", "is"],
      ["We like [paint] pictures.", "painting", "paints", "paint"],
      ["What about [fly] a kite?", "flying", "flies", "fly"],
      ["It is sunny in [Summer].", "summer", "SUMmer", "Summer"],
    ],
    "grammar-sort": [
      ["I'm flying a kite.", "Ahora", "Gustos"],
      ["I like painting pictures.", "Gustos", "Ahora"],
      ["She's planting flowers.", "Ahora", "Gustos"],
      ["I don't like riding my bike.", "Gustos", "Ahora"],
    ],
    "fill-blank": [
      ["I ___ reading a book now.", "am", "is", "are"],
      ["I like ___ my bike.", "riding", "ride", "rides"],
      ["What about ___ a kite?", "flying", "fly", "flies"],
      ["In ___, it can be snowy.", "winter", "Winter", "WINter"],
    ],
    "choose-answer": [
      ["What are you doing now?", "I'm painting pictures.", "I paint pictures every day.", "It's cloudy."],
      ["Do you like planting flowers?", "Yes, I do.", "Yes, I am.", "Yes, I have."],
      ["What about having a picnic? You can't go.", "Sorry, I can't.", "Good idea!", "I'm having a picnic."],
    ],
  },
  "english-2-b1-s03": {
    phrases: [
      ["giraffe", "A giraffe has got a long neck", "Una jirafa tiene el cuello largo."],
      ["eagle", "Has the eagle got wings?", "¿El águila tiene alas?"],
      ["bear", "The bear has got big brown eyes", "El oso tiene los ojos grandes y marrones."],
      ["crocodile", "Crocodiles can swim", "Los cocodrilos saben nadar."],
      ["monkey", "The monkey is eating a banana", "El mono está comiendo un plátano."],
      ["fox", "I think the fox is cute", "Creo que el zorro es mono."],
    ],
    "fix-mistake": [
      ["A giraffe [have] got a long neck.", "has", "is", "have"],
      ["An eagle has got a [beak long].", "long beak", "beak a long", "beak long"],
      ["Crocodiles can [swimming].", "swim", "swims", "swimming"],
      ["The monkeys [is] eating bananas.", "are", "am", "is"],
    ],
    "grammar-sort": [
      ["One zebra", "Is", "Are"],
      ["Two crocodiles", "Are", "Is"],
      ["One giraffe", "Is", "Are"],
      ["Three monkeys", "Are", "Is"],
    ],
    "fill-blank": [
      ["A giraffe ___ got a long neck.", "has", "have", "is"],
      ["The crocodiles ___ eating now.", "are", "is", "am"],
      ["It ___ a zebra.", "is", "are", "have"],
      ["Monkeys like ___ bananas.", "eating", "eat", "eats"],
      ["I ___ the little fox is cute.", "think", "thinks", "thinking"],
    ],
    "choose-answer": [
      ["Has the giraffe got a long neck?", "Yes, it has.", "Yes, it can.", "Yes, it is."],
      ["What has the giraffe got?", "a long neck", "a neck long", "a long the neck"],
      ["The bear's eyes are big and brown. What has it got?", "big brown eyes", "brown big eyes", "eyes big brown"],
      ["Can crocodiles swim?", "Yes, they can.", "Yes, they are.", "Yes, they have."],
    ],
  },
  "english-2-b1-s04": {
    phrases: [
      ["Mexico", "Where are you from?", "¿De dónde eres?"],
      ["Spain", "I am from Spain", "Soy de España."],
      ["mango", "What are these mangoes for?", "¿Para qué son estos mangos?"],
      ["pineapple", "Her favourite fruit is pineapple", "La fruta favorita de ella es la piña."],
      ["palace", "Don't climb the palace wall", "No trepes por el muro del palacio."],
      ["New Zealand", "We play rugby in New Zealand", "Jugamos al rugby en Nueva Zelanda."],
    ],
    "fix-mistake": [
      ["I [is] from Mexico.", "am", "are", "is"],
      ["He [like] mangoes.", "likes", "liking", "like"],
      ["She likes kiwi. It is [his] favourite fruit.", "her", "their", "his"],
      ["We play rugby [on] New Zealand.", "in", "at", "on"],
    ],
    "grammar-sort": [
      ["Mangoes in my hand", "These", "Those"],
      ["Coconuts over there", "Those", "These"],
      ["Kiwis right here", "These", "Those"],
      ["Pineapples far away", "Those", "These"],
    ],
    "fill-blank": [
      ["She is in my class. ___ favourite fruit is mango.", "Her", "His", "Our"],
      ["He ___ to eat pineapple.", "likes", "like", "liking"],
      ["___ climb the palace wall.", "Don't", "Doesn't", "Aren't"],
      ["We play rugby ___ New Zealand.", "in", "on", "at"],
      ["This is ___ flag. It belongs to Canada.", "Canada's", "Canadas", "Canada is"],
    ],
    "choose-answer": [
      ["Where are you from?", "I'm from Mexico.", "They're from Mexico.", "Mexico is a country."],
      ["What are these? 🥭 🥭", "They're mangoes.", "It's a mango.", "There is a mango."],
      ["You give your friend a kiwi to taste. What do you say?", "Try a kiwi.", "She tries a kiwi.", "This is a mango."],
      ["What are these? 🥥 🥥", "They're coconuts.", "It's a coconut.", "He's a friend."],
    ],
  },
  "english-2-b1-s05": {
    phrases: [
      ["read comics", "She reads comics at the café", "Ella lee cómics en la cafetería."],
      ["play basketball", "He doesn't play basketball", "Él no juega al baloncesto."],
      ["walk the dog", "Does she walk the dog?", "¿Ella pasea al perro?"],
      ["cinema", "We go to the cinema on Saturdays", "Vamos al cine los sábados."],
      ["sports centre", "Meet me at the sports centre", "Nos vemos en el polideportivo."],
      ["read a comic", "Let's read a comic", "Vamos a leer un cómic."],
    ],
    "fix-mistake": [
      ["She [read] comics at the café.", "reads", "reading", "read"],
      ["He doesn't [plays] basketball.", "play", "playing", "plays"],
      ["[Do] she walk the dog?", "Does", "Is", "Do"],
      ["We go to the cinema [at] Saturdays.", "on", "in", "at"],
    ],
    "grammar-sort": [
      ["Saturday · go to the cinema", "On", "At"],
      ["ten o'clock · meet at the café", "At", "On"],
      ["Monday · play a board game", "On", "At"],
      ["three o'clock · go to the swimming pool", "At", "On"],
    ],
    "fill-blank": [
      ["She ___ comics at the café.", "reads", "read", "reading"],
      ["He doesn't ___ basketball at the swimming pool.", "play", "plays", "playing"],
      ["We go to the cinema ___ Saturdays.", "on", "in", "at"],
      ["Meet me at the sports centre ___ ten o'clock.", "at", "on", "in"],
      ["You can ___ a board game in the games room.", "play", "plays", "playing"],
    ],
    "choose-answer": [
      ["Does she walk the dog in the forest?", "Yes, she does.", "Yes, she is.", "Yes, she do."],
      ["Where do they go to swim?", "They go to the swimming pool.", "They like swimming.", "They go at ten o'clock."],
      ["You want to read a comic with a friend. What do you say?", "Let's read a comic.", "She reads a comic.", "Don't read the comic."],
      ["You see three things. Where does the comma go?", "a river, a lake and a mountain", "a river a lake, and a mountain", "a, river a lake and a mountain"],
    ],
  },
  "english-2-b1-s06": {
    phrases: [
      ["shells", "There are two shells in the sand", "Hay dos conchas en la arena."],
      ["sandcastle", "There is a sandcastle on the beach", "Hay un castillo de arena en la playa."],
      ["insect", "There aren't any insects here", "Aquí no hay insectos."],
      ["collect shells", "Are you collecting shells?", "¿Estás recogiendo conchas?"],
      ["swim in the sea", "We are swimming in the sea", "Estamos nadando en el mar."],
      ["play volleyball", "What about playing volleyball?", "¿Y si jugamos al voleibol?"],
    ],
    "fix-mistake": [
      ["There [is] two shells.", "are", "am", "is"],
      ["There [aren't] a towel here.", "isn't", "am not", "aren't"],
      ["We [is] making a sandcastle.", "are", "am", "is"],
      ["How [much] shells are there?", "many", "any", "much"],
    ],
    "grammar-sort": [
      ["One shell", "There is", "There are"],
      ["Two towels", "There are", "There is"],
      ["One sandcastle", "There is", "There are"],
      ["Three waves", "There are", "There is"],
    ],
    "fill-blank": [
      ["There ___ two shells in the sand.", "are", "is", "am"],
      ["There aren't ___ insects on the towel.", "any", "a", "an"],
      ["We ___ making a sandcastle now.", "are", "is", "am"],
      ["I like ice lollies, ___ my sister doesn't.", "but", "than", "of"],
    ],
    "choose-answer": [
      ["How many shells are there? 🐚 🐚 🐚", "There are three shells.", "There is a shell.", "They're in the sand."],
      ["Are you collecting shells?", "Yes, we are.", "Yes, we do.", "Yes, we can."],
      ["What about playing volleyball? You want to play.", "Good idea!", "Sorry, I can't.", "There is a volleyball."],
    ],
  },
  "english-2-b1-s07": {
    phrases: [
      ["lorry", "She is driving a lorry", "Ella está conduciendo un camión."],
      ["bus", "Is he driving a bus?", "¿Está conduciendo un autobús?"],
      ["traffic lights", "There aren't any traffic lights here", "Aquí no hay semáforos."],
      ["cross", "Look right and left before you cross", "Mira a la derecha y a la izquierda antes de cruzar."],
      ["road", "Don't run near the road", "No corras cerca de la carretera."],
      ["train", "He takes the train every day", "Él coge el tren todos los días."],
    ],
    "fix-mistake": [
      ["She's [drive] a lorry now.", "driving", "drives", "drive"],
      ["There aren't [a] traffic lights here.", "any", "an", "a"],
      ["Don't [runs] near the road.", "run", "running", "runs"],
      ["He [walk] to school every day.", "walks", "walking", "walk"],
    ],
    "grammar-sort": [
      ["Look left and right.", "Norma", "Ahora"],
      ["She's driving a bus.", "Ahora", "Norma"],
      ["Put on your seat belt.", "Norma", "Ahora"],
      ["They're waiting for the train.", "Ahora", "Norma"],
    ],
    "fill-blank": [
      ["She's ___ a lorry now.", "driving", "drive", "drives"],
      ["There aren't ___ traffic lights on this road.", "any", "a", "an"],
      ["Look right ___ left before you cross.", "and", "because", "than"],
      ["Every day, she ___ to the train station.", "walks", "walk", "walking"],
    ],
    "choose-answer": [
      ["Is she driving a lorry?", "Yes, she is.", "Yes, she does.", "Yes, she can."],
      ["Your friend starts running near the road. What do you say?", "Don't run.", "Run fast.", "She doesn't run."],
      ["What is she doing now? 🚌", "She's driving a bus.", "We're driving a bus.", "She drives a bus every day."],
    ],
  },
  "english-2-b1-s08": {
    phrases: [
      ["camera", "The camera is mine", "La cámara es mía."],
      ["headphones", "Whose headphones are these?", "¿De quién son estos auriculares?"],
      ["bag", "This is Tom's bag", "Esta es la mochila de Tom."],
      ["toy", "These toys are yours", "Estos juguetes son tuyos."],
      ["table", "There are two tables here", "Aquí hay dos mesas."],
      ["school fair", "Let's go to the school fair", "Vamos a la feria del cole."],
    ],
    "fix-mistake": [
      ["This is my camera. It is [my].", "mine", "me", "my"],
      ["Whose headphones [is] these?", "are", "am", "is"],
      ["[This] two toys are mine.", "These", "That", "This"],
      ["My scooter doesn't [goes] fast.", "go", "going", "goes"],
    ],
    "grammar-sort": [
      ["It's my camera.", "Mine", "Yours"],
      ["It's your bag.", "Yours", "Mine"],
      ["They are my headphones.", "Mine", "Yours"],
      ["They are your toys.", "Yours", "Mine"],
    ],
    "fill-blank": [
      ["This is my camera. The camera is ___.", "mine", "my", "me"],
      ["This bag belongs to Tom. It is ___ bag.", "Tom's", "Toms", "Tom is"],
      ["Look at the two toys in my hands. ___ toys are mine.", "These", "This", "That"],
      ["My scooter doesn't ___ fast.", "go", "goes", "going"],
    ],
    "choose-answer": [
      ["Whose headphones are these? They belong to Ella.", "They're Ella's.", "They're new.", "They're on the mat."],
      ["You see two tables at the school fair. What do you say?", "There are tables at the school fair.", "There's a table at the school fair.", "There isn't a table at the school fair."],
      ["You want to go to the school fair with a friend. What do you say?", "Let's go to the school fair.", "She goes to the school fair.", "The school fair is today."],
      ["You start a message to Grace. What do you write first?", "Hello, Grace!", "See you on Saturday!", "Bye for now!"],
    ],
  },
  "english-2-b1-s09": {
    phrases: [
      ["library", "We were at the library yesterday", "Ayer estábamos en la biblioteca."],
      ["cinema", "I wasn't at the cinema", "No estaba en el cine."],
      ["zoo", "Were you at the zoo?", "¿Estabas en el zoo?"],
      ["market", "We went to the market on Saturday", "Fuimos al mercado el sábado."],
      ["surprise party", "The surprise party starts at half past four", "La fiesta sorpresa empieza a las cuatro y media."],
      ["key", "This is Grandma's key", "Esta es la llave de la abuela."],
    ],
    "fix-mistake": [
      ["We [was] at the library yesterday.", "were", "are", "was"],
      ["I [weren't] at the cinema yesterday.", "wasn't", "aren't", "weren't"],
      ["We went to the zoo [in] Saturday.", "on", "at", "in"],
      ["We [go] to the market yesterday.", "went", "going", "go"],
    ],
    "grammar-sort": [
      ["I · at the library", "Was", "Were"],
      ["We · at the zoo", "Were", "Was"],
      ["Grandma · at home", "Was", "Were"],
      ["They · at the market", "Were", "Was"],
    ],
    "fill-blank": [
      ["We ___ at the library yesterday.", "were", "was", "are"],
      ["I was at home. I ___ at the cinema.", "wasn't", "weren't", "aren't"],
      ["We went to the zoo ___ weekend.", "last", "yesterday", "ago"],
      ["We went to the market ___ Saturday morning.", "on", "at", "in"],
      ["Yesterday, we ___ to the cinema.", "went", "go", "going"],
    ],
    "choose-answer": [
      ["Where were you yesterday?", "I was at the supermarket.", "I am at the supermarket now.", "They were at the supermarket."],
      ["It's 4:30. When does the surprise party start?", "At half past four.", "At four o'clock.", "At half past five."],
      ["What do you do every weekend?", "I visit my grandparents every weekend.", "I was at the library yesterday.", "I went swimming last night."],
      ["Grandma has a key. Whose key is it?", "It's Grandma's key.", "It's my cousin's key.", "It's a new key."],
    ],
  },
};

export function getGrammarPractice(sectionId: string): GrammarPractice | undefined {
  const practice = sections[sectionId];
  if (!practice) return undefined;

  const fillBlank = [...practice["fill-blank"]];
  const chooseAnswer = [...practice["choose-answer"]];
  for (const [topicId, questions] of Object.entries(topicQuestions)) {
    if (!topicId.startsWith(`${sectionId}-`)) continue;
    for (const [prompt, answer, firstDistractor, ...otherDistractors] of questions) {
      if (!prompt || !answer || !firstDistractor) continue;
      const rounds = prompt.includes("___") ? fillBlank : chooseAnswer;
      rounds.push([prompt, answer, firstDistractor, ...otherDistractors]);
    }
  }
  return { ...practice, "fill-blank": fillBlank, "choose-answer": chooseAnswer };
}

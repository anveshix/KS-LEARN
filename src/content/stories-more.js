// Six more story paths for class 4, written to build courage, perseverance and self-respect.
// Same shape as STORIES: a situation, two levels of choice, and endings that show a natural
// consequence without calling the child bad. Every story has a brave or try-again route, and
// the weaker choices lead to a gentle second chance. Choices are never graded or stored.
import { L } from '../core/i18n.js';

export const STORIES_MORE = [
  {
    id: 'story.stage', icon: '🎤', grade: 4, strand: 'e',
    title: L('Shaky knees at assembly', 'असेंबली में काँपते घुटने'),
    blurb: L('Ma\'am picks you to recite a poem at Monday assembly. Your heart starts beating like a drum.', 'मैडम ने सोमवार की असेंबली में कविता सुनाने के लिए तुम्हें चुना है। दिल ढोल की तरह धड़कने लगा है।'),
    place: L('The school ground, Monday morning', 'स्कूल का मैदान, सोमवार की सुबह'),
    start: 'start',
    nodes: {
      start: {
        text: L('On Friday Ma\'am says, “You will recite our class poem at Monday assembly.” The whole school will be there. Your throat goes dry and your eyes sting. You want to say no.',
          'शुक्रवार को मैडम कहती हैं, “सोमवार की असेंबली में हमारी कक्षा की कविता तुम सुनाओगे।” पूरा स्कूल वहाँ होगा। गला सूख जाता है और आँखें जलने लगती हैं। मन करता है कि मना कर दो।'),
        choices: [
          { label: L('Practise a little every day, even if it feels silly.', 'रोज़ थोड़ा अभ्यास करो, चाहे अजीब लगे।'), next: 'practise' },
          { label: L('Tell Ma\'am you are scared, and ask for help.', 'मैडम को बताओ कि डर लग रहा है, और मदद माँगो।'), next: 'ask' },
          { label: L('Plan to say you have a stomach ache on Monday.', 'सोचो कि सोमवार को पेट दर्द का बहाना बना दोगे।'), next: 'hide' },
        ],
      },
      practise: {
        text: L('You practise in front of the mirror, then Dadi, then the goat in the yard. On Sunday night you forget the third line and your eyes fill up. Dadi says, “Forgetting in practice is how remembering begins.”',
          'तुम शीशे के सामने अभ्यास करते हो, फिर दादी के सामने, फिर आँगन की बकरी के सामने। रविवार रात तुम तीसरी पंक्ति भूल जाते हो और आँखें भर आती हैं। दादी कहती हैं, “अभ्यास में भूलना ही याद रखने की शुरुआत है।”'),
        choices: [
          { label: L('Say it once more, slowly, and go to sleep.', 'एक बार और धीरे-धीरे बोलो, और सो जाओ।'), next: 'brave' },
          { label: L('Ask Dadi to write the first word of each line on a small card.', 'दादी से कहो कि हर पंक्ति का पहला शब्द एक छोटे कार्ड पर लिख दें।'), next: 'card' },
        ],
      },
      ask: {
        text: L('You find Ma\'am in the staff room. In a small voice you say, “Ma\'am, I am scared. My knees shake.” She smiles. “Mine shook too, the first time. Shall we make a plan?”',
          'तुम स्टाफ़ रूम में मैडम के पास जाते हो। धीमी आवाज़ में कहते हो, “मैडम, मुझे डर लग रहा है। मेरे घुटने काँपते हैं।” वे मुस्कुराती हैं। “पहली बार मेरे भी काँपे थे। चलो, कोई तरकीब सोचें?”'),
        choices: [
          { label: L('Practise once on the empty stage with Ma\'am.', 'मैडम के साथ खाली मंच पर एक बार अभ्यास करो।'), next: 'rehearse' },
          { label: L('Ask if your friend Riya can stand beside you.', 'पूछो कि क्या तुम्हारी दोस्त रिया तुम्हारे पास खड़ी हो सकती है।'), next: 'friend' },
        ],
      },
      hide: {
        text: L('On Monday morning you hold your stomach and tell Amma you feel sick. She touches your forehead. It is cool. She does not argue. She just sits beside you and waits.',
          'सोमवार सुबह तुम पेट पकड़कर अम्मा से कहते हो कि तबीयत ठीक नहीं। वे माथा छूती हैं। माथा ठंडा है। वे बहस नहीं करतीं। बस पास बैठकर इंतज़ार करती हैं।'),
        choices: [
          { label: L('Tell her the truth: “I am scared, not sick.”', 'सच बता दो: “मैं बीमार नहीं, डरा हुआ हूँ।”'), next: 'truth' },
          { label: L('Stay in bed and miss the assembly.', 'बिस्तर में रहो और असेंबली छोड़ दो।'), next: 'missed' },
        ],
      },
      truth: {
        text: L('Amma does not laugh. She holds your cold hands. “Being scared means this matters to you,” she says. “Brave people feel scared too. They just take the fear along with them.”',
          'अम्मा हँसती नहीं। वे तुम्हारे ठंडे हाथ थाम लेती हैं। “डर लगने का मतलब है कि यह बात तुम्हारे लिए ज़रूरी है,” वे कहती हैं। “बहादुरों को भी डर लगता है। बस वे डर को साथ लेकर चल पड़ते हैं।”'),
        choices: [
          { label: L('Go to school and recite, shaky knees and all.', 'स्कूल जाओ और काँपते घुटनों के साथ ही कविता सुनाओ।'), next: 'shaky' },
          { label: L('Go early and tell Ma\'am how you feel.', 'जल्दी स्कूल जाओ और मैडम को अपने मन की बात बताओ।'), next: 'ask' },
        ],
      },
      brave: {
        end: true,
        text: L('On Monday your first line wobbles. Then the practised lines come out one by one, like steps you know even in the dark. The whole school claps. Your hands still tremble, and you are smiling.',
          'सोमवार को पहली पंक्ति लड़खड़ाती है। फिर अभ्यास की हुई पंक्तियाँ एक-एक करके निकलने लगती हैं, जैसे अँधेरे में भी जानी-पहचानी सीढ़ियाँ। पूरा स्कूल ताली बजाता है। हाथ अब भी काँप रहे हैं, और तुम मुस्कुरा रहे हो।'),
        lesson: L('Fear does not leave before you are brave. You practise, you feel scared, and you go anyway. That is courage.',
          'बहादुर बनने से पहले डर चला नहीं जाता। तुम अभ्यास करते हो, डरते हो, फिर भी आगे बढ़ते हो। यही हिम्मत है।'),
        reflection: {
          q: L('What helped your words come out?', 'तुम्हारे शब्द बाहर आने में किसने मदद की?'),
          options: [
            L('Practising many times.', 'कई बार अभ्यास करने ने।'),
            L('Knowing that being scared is normal.', 'यह जानने ने कि डर लगना आम बात है।'),
            L('Remembering that Dadi believed in me.', 'यह याद रखने ने कि दादी को मुझ पर भरोसा है।'),
          ],
        },
      },
      card: {
        end: true,
        text: L('Dadi writes four tiny words on a card: Sun, River, Bird, Home. On stage your mind goes blank for one second. You peek, see “River”, and the whole line rushes back. Nobody even notices.',
          'दादी एक कार्ड पर चार छोटे शब्द लिखती हैं: सूरज, नदी, चिड़िया, घर। मंच पर एक पल को दिमाग़ खाली हो जाता है। तुम कार्ड देखते हो, “नदी” दिखता है, और पूरी पंक्ति झट से लौट आती है। किसी को पता भी नहीं चलता।'),
        lesson: L('Asking for a small help is smart, not weak. Brave people use helpers: a card, a slow breath, a friendly face.',
          'छोटी-सी मदद माँगना समझदारी है, कमज़ोरी नहीं। बहादुर लोग भी सहारा लेते हैं: एक कार्ड, एक धीमी साँस, एक मुस्कुराता चेहरा।'),
        reflection: {
          q: L('What small helper could you use when you feel nervous?', 'घबराहट में तुम कौन-सा छोटा सहारा ले सकते हो?'),
          options: [
            L('A card with the first words.', 'पहले शब्दों वाला कार्ड।'),
            L('Three slow breaths.', 'तीन लंबी, धीमी साँसें।'),
            L('Looking at one kind face.', 'किसी एक अपने चेहरे को देखना।'),
          ],
        },
      },
      rehearse: {
        end: true,
        text: L('Ma\'am stands where the children will stand, and you recite to her and the empty ground. Your voice shakes, then steadies. At assembly the place already feels known. You finish, and Ma\'am gives you a big thumbs up.',
          'मैडम वहाँ खड़ी होती हैं जहाँ बच्चे खड़े होंगे, और तुम उन्हें और खाली मैदान को कविता सुनाते हो। आवाज़ पहले काँपती है, फिर सँभल जाती है। असेंबली में वह जगह पहले से जानी-पहचानी लगती है। कविता पूरी होती है, और मैडम अँगूठा उठाकर शाबाशी देती हैं।'),
        lesson: L('Saying “I am scared” to someone who can help is a brave first step. Together, one big fear can become a small plan.',
          'मदद कर सकने वाले से “मुझे डर लग रहा है” कहना हिम्मत का पहला कदम है। साथ मिलकर एक बड़ा डर छोटी-सी योजना बन सकता है।'),
        reflection: {
          q: L('Who could you tell when something feels too big?', 'जब कोई बात बहुत बड़ी लगे, तब तुम किसे बता सकते हो?'),
          options: [
            L('My teacher.', 'अपनी टीचर को।'),
            L('Amma, Papa or Dadi.', 'अम्मा, पापा या दादी को।'),
            L('A friend I trust.', 'किसी भरोसेमंद दोस्त को।'),
          ],
        },
      },
      friend: {
        end: true,
        text: L('Riya stands next to you. When your voice shakes, she smiles, and you look at her instead of the crowd. You finish the whole poem. Next month it is Riya\'s turn, and this time you stand beside her.',
          'रिया तुम्हारे पास खड़ी होती है। जब आवाज़ काँपती है, वह मुस्कुराती है, और तुम भीड़ की जगह उसे देखते हो। तुम पूरी कविता सुना देते हो। अगले महीने रिया की बारी है, और इस बार तुम उसके पास खड़े होते हो।'),
        lesson: L('Courage can be shared. When a friend stands with you, you borrow a little of their courage, and later you can give some back.',
          'हिम्मत बाँटी जा सकती है। दोस्त साथ खड़ा हो तो तुम उसकी थोड़ी हिम्मत उधार लेते हो, और बाद में लौटा भी सकते हो।'),
        reflection: {
          q: L('How can you help a friend who is scared?', 'डरे हुए दोस्त की मदद तुम कैसे कर सकते हो?'),
          options: [
            L('Stand beside them.', 'उसके पास खड़े होकर।'),
            L('Smile, and never laugh at them.', 'मुस्कुराकर, और उस पर कभी न हँसकर।'),
            L('Practise with them.', 'उसके साथ अभ्यास करके।'),
          ],
        },
      },
      missed: {
        end: true,
        text: L('You stay home. At assembly time you think, “Now someone else is saying my poem.” The relief lasts one hour. Amma says, “There will be another assembly. You can choose again.”',
          'तुम घर पर रह जाते हो। असेंबली के समय सोचते हो, “अब कोई और मेरी कविता सुना रहा होगा।” राहत बस एक घंटा रहती है। अम्मा कहती हैं, “अगली असेंबली फिर आएगी। तब तुम फिर से चुन सकते हो।”'),
        lesson: L('Hiding from a fear feels good for a while, but the fear stays. Every fear brings a next time, and you can choose to face it.',
          'डर से छिपना थोड़ी देर अच्छा लगता है, पर डर वहीं रहता है। हर डर एक अगला मौका लाता है, और तुम उसका सामना करना चुन सकते हो।'),
        reflection: {
          q: L('What could you try next time?', 'अगली बार तुम क्या करके देख सकते हो?'),
          options: [
            L('Tell someone I am scared.', 'किसी को बताऊँगा कि मुझे डर लग रहा है।'),
            L('Practise a little every day.', 'रोज़ थोड़ा अभ्यास करूँगा।'),
            L('Go, even with shaky knees.', 'काँपते घुटनों के साथ भी जाऊँगा।'),
          ],
        },
      },
      shaky: {
        end: true,
        text: L('You walk up on jelly legs. Your first line comes out tiny. You breathe, think of Amma\'s warm hands, and say the next line louder. Afterwards Ma\'am whispers, “I saw your knees shaking, and you still did it.”',
          'तुम काँपती टाँगों से आगे बढ़ते हो। पहली पंक्ति बहुत धीमी निकलती है। तुम साँस लेते हो, अम्मा के गरम हाथ याद करते हो, और अगली पंक्ति ज़ोर से बोलते हो। बाद में मैडम धीरे से कहती हैं, “मैंने तुम्हारे घुटने काँपते देखे, फिर भी तुमने कर दिखाया।”'),
        lesson: L('You do not have to feel brave to be brave. Doing a hard thing while you are scared is the bravest kind of all.',
          'बहादुर होने के लिए बहादुर महसूस करना ज़रूरी नहीं। डरते हुए भी कठिन काम करना सबसे बड़ी बहादुरी है।'),
        reflection: {
          q: L('What did being scared teach you?', 'डर ने तुम्हें क्या सिखाया?'),
          options: [
            L('Scared does not mean I cannot.', 'डरने का मतलब यह नहीं कि मैं नहीं कर सकता।'),
            L('My knees can shake and I can still speak.', 'घुटने काँप सकते हैं, फिर भी मैं बोल सकता हूँ।'),
            L('Telling the truth made it lighter.', 'सच बताने से मन हल्का हुआ।'),
          ],
        },
      },
    },
  },
  {
    id: 'story.puzzle', icon: '🧩', grade: 4, strand: 'm',
    title: L('The sum that would not open', 'जो सवाल खुल ही नहीं रहा था'),
    blurb: L('One homework sum has beaten you three times. Your eyes are getting wet.', 'होमवर्क का एक सवाल तुम्हें तीन बार हरा चुका है। आँखें भीगने लगी हैं।'),
    place: L('Homework time, under the kitchen bulb', 'होमवर्क का समय, रसोई के बल्ब के नीचे'),
    start: 'start',
    nodes: {
      start: {
        text: L('The last homework sum says: “Nana has 4 baskets of 25 mangoes each. He sells 37. How many are left?” You have tried three times, and every answer looks wrong. Your pencil is chewed and your eyes feel hot.',
          'होमवर्क का आख़िरी सवाल है: “नाना के पास 25-25 आमों की 4 टोकरियाँ हैं। वे 37 आम बेच देते हैं। कितने बचे?” तुम तीन बार कोशिश कर चुके हो, और हर उत्तर गलत लगता है। पेंसिल चबाई हुई है और आँखें गरम हो रही हैं।'),
        choices: [
          { label: L('Shut the notebook. You are just bad at maths.', 'कॉपी बंद कर दो। तुम्हें तो गणित आता ही नहीं।'), next: 'giveup' },
          { label: L('Copy the answer from your cousin\'s old notebook.', 'चचेरे भाई की पुरानी कॉपी से उत्तर उतार लो।'), next: 'copy' },
          { label: L('Drink water, walk around, then try a new way.', 'पानी पियो, थोड़ा टहलो, फिर नए तरीके से कोशिश करो।'), next: 'pause' },
        ],
      },
      giveup: {
        text: L('You shut the notebook hard, and a tear falls on the cover. Papa looks up from his newspaper. “Tough one?” he asks. Then he just waits.',
          'तुम ज़ोर से कॉपी बंद करते हो, और एक आँसू कवर पर गिर जाता है। पापा अख़बार से नज़र उठाते हैं। “मुश्किल वाला है?” वे पूछते हैं। फिर बस इंतज़ार करते हैं।'),
        choices: [
          { label: L('Say, “Yes. Will you sit with me while I try once more?”', 'कहो, “हाँ। जब मैं एक बार और कोशिश करूँ, आप मेरे पास बैठेंगे?”'), next: 'together' },
          { label: L('Say, “I am bad at maths,” and go to bed.', 'कहो, “मुझे गणित नहीं आता,” और सोने चले जाओ।'), next: 'bed' },
        ],
      },
      copy: {
        text: L('Your cousin\'s old notebook says 63. You copy it. It is right, but you do not know why. Next day Sir asks, “Who will show the class how to solve sum 5?” He looks at you.',
          'चचेरे भाई की पुरानी कॉपी में 63 लिखा है। तुम उतार लेते हो। उत्तर सही है, पर तुम्हें पता नहीं क्यों। अगले दिन सर पूछते हैं, “कौन कक्षा को दिखाएगा कि सवाल 5 कैसे हल होगा?” वे तुम्हारी ओर देखते हैं।'),
        choices: [
          { label: L('Tell Sir the truth: you copied it, and you want to learn how.', 'सर को सच बताओ: उत्तर उतारा था, और अब सीखना चाहते हो।'), next: 'honest' },
          { label: L('Walk to the board and hope it comes to you.', 'बोर्ड तक जाओ और उम्मीद करो कि याद आ जाएगा।'), next: 'board' },
        ],
      },
      pause: {
        text: L('You drink some water and walk around the courtyard twice. The neem leaves sway in the breeze. When you come back, the sum is the same, but you feel less tight inside.',
          'तुम पानी पीते हो और आँगन के दो चक्कर लगाते हो। नीम की पत्तियाँ हवा में झूल रही हैं। लौटते हो तो सवाल वही है, पर अंदर का तनाव कुछ कम हो गया है।'),
        choices: [
          { label: L('Draw the 4 baskets and write 25 in each.', '4 टोकरियाँ बनाओ और हर एक में 25 लिखो।'), next: 'draw' },
          { label: L('Write down exactly which part confuses you, and ask Didi.', 'ठीक-ठीक लिखो कि कौन-सा हिस्सा उलझा रहा है, और दीदी से पूछो।'), next: 'precise' },
        ],
      },
      together: {
        end: true,
        text: L('Papa sits beside you but does not take the pencil. “Read it to me slowly.” Reading aloud, you see two steps. First count all the mangoes: 25, 50, 75, 100. Then 100 minus 37 is 63. You found it yourself!',
          'पापा पास बैठते हैं, पर पेंसिल नहीं लेते। “मुझे धीरे-धीरे पढ़कर सुनाओ।” ज़ोर से पढ़ते हुए तुम्हें दो कदम दिखते हैं। पहले सारे आम गिनो: 25, 50, 75, 100। फिर 100 में से 37 घटाओ तो 63। यह तुमने खुद निकाला!'),
        lesson: L('“I cannot do it” is a feeling, not a fact. Add one small word: “yet”. Asking someone to sit with you is a brave way to keep going.',
          '“मुझसे नहीं होगा” एक भावना है, सच नहीं। उसमें दो छोटे शब्द जोड़ो: “अभी तक”। किसी से पास बैठने को कहना, हिम्मत से आगे बढ़ते रहने का तरीका है।'),
        reflection: {
          q: L('What could you say instead of “I am bad at maths”?', '“मुझे गणित नहीं आता” की जगह तुम क्या कह सकते हो?'),
          options: [
            L('“I cannot do it yet.”', '“अभी तक नहीं आया, पर आ जाएगा।”'),
            L('“This one is hard. Let me try another way.”', '“यह कठिन है। दूसरे तरीके से करके देखता हूँ।”'),
            L('“Can someone sit with me?”', '“कोई मेरे पास बैठेगा?”'),
          ],
        },
      },
      bed: {
        end: true,
        text: L('You go to bed with the sum buzzing in your head. Next morning, while brushing your teeth, you stop. “Wait! 4 baskets of 25 is 100!” A rested brain found the way. You run to your notebook, toothpaste and all.',
          'तुम सोने जाते हो, पर सवाल दिमाग़ में भिनभिनाता रहता है। अगली सुबह ब्रश करते हुए तुम रुक जाते हो। “अरे! 25 वाली 4 टोकरियाँ मतलब 100!” आराम किए दिमाग़ ने रास्ता ढूँढ लिया। तुम मुँह में टूथपेस्ट लिए ही कॉपी की ओर दौड़ पड़ते हो।'),
        lesson: L('Feeling “bad at maths” after a hard sum is normal, but it is not true. A tired brain often needs rest. Next time, try a short break before you give up.',
          'कठिन सवाल के बाद “मुझे गणित नहीं आता” लगना आम है, पर यह सच नहीं। थके दिमाग़ को अक्सर आराम चाहिए। अगली बार हार मानने से पहले थोड़ा रुककर देखना।'),
        reflection: {
          q: L('What helps your brain when it feels stuck?', 'जब दिमाग़ अटक जाए, तब उसे क्या मदद करता है?'),
          options: [
            L('Rest or sleep.', 'आराम या नींद।'),
            L('Water and a short walk.', 'पानी और थोड़ा टहलना।'),
            L('Trying again in a new way.', 'नए तरीके से फिर कोशिश।'),
          ],
        },
      },
      honest: {
        end: true,
        text: L('Your heart thumps, but you say it. “Sir, I copied it. I want to learn how.” Sir is quiet, then says, “Thank you for telling me. That took courage.” He solves it slowly with the class, and now 63 makes sense.',
          'दिल ज़ोर से धड़कता है, पर तुम कह देते हो। “सर, मैंने उत्तर उतारा था। मैं इसे करना सीखना चाहता हूँ।” सर एक पल चुप रहते हैं, फिर कहते हैं, “सच बताने के लिए धन्यवाद। इसमें हिम्मत लगती है।” वे कक्षा के साथ धीरे-धीरे सवाल हल करते हैं, और अब 63 समझ में आ जाता है।'),
        lesson: L('Copying gives you the answer but not the understanding. Saying “I do not understand yet” out loud is one of the bravest things in a classroom.',
          'नकल से उत्तर मिल जाता है, समझ नहीं। कक्षा में ज़ोर से कहना “मुझे अभी समझ नहीं आया” सबसे बहादुरी भरे कामों में से एक है।'),
        reflection: {
          q: L('Why is it brave to say “I do not understand”?', '“मुझे समझ नहीं आया” कहना बहादुरी क्यों है?'),
          options: [
            L('Others may feel the same.', 'दूसरों को भी शायद समझ न आया हो।'),
            L('It is where learning starts.', 'सीखना यहीं से शुरू होता है।'),
            L('Because it is the truth.', 'क्योंकि यही सच है।'),
          ],
        },
      },
      board: {
        end: true,
        text: L('At the board your mind goes blank. Sir says gently, “Answers are good. Ways are better. Let us find the way together.” Step by step the class helps, and at last you see where 63 comes from.',
          'बोर्ड पर पहुँचकर दिमाग़ खाली हो जाता है। सर प्यार से कहते हैं, “उत्तर अच्छा है। तरीका उससे भी अच्छा। चलो, साथ मिलकर तरीका ढूँढें।” कदम-दर-कदम कक्षा मदद करती है, और आख़िर में तुम्हें दिख जाता है कि 63 कहाँ से आया।'),
        lesson: L('A copied answer is like a borrowed bicycle you never learnt to ride. It looks fine until you must ride it yourself.',
          'नकल किया उत्तर उधार की उस साइकिल जैसा है जिसे चलाना सीखा ही न हो। सब ठीक दिखता है, जब तक खुद न चलानी पड़े।'),
        reflection: {
          q: L('What will you try next time a sum feels impossible?', 'अगली बार जब कोई सवाल नामुमकिन लगे, तब क्या करोगे?'),
          options: [
            L('Try one new way first.', 'पहले एक नया तरीका आज़माऊँगा।'),
            L('Ask about the exact part I do not get.', 'ठीक वही हिस्सा पूछूँगा जो समझ नहीं आया।'),
            L('Take a short break, then come back.', 'थोड़ा रुककर फिर लौटूँगा।'),
          ],
        },
      },
      draw: {
        end: true,
        text: L('You draw 4 baskets and write 25 in each. Adding them: 25, 50, 75, 100. So Nana had 100 mangoes! 100 take away 37 is 63. You check it twice. It is right, and this time you know why.',
          'तुम 4 टोकरियाँ बनाकर हर एक में 25 लिखते हो। जोड़ते जाओ: 25, 50, 75, 100। तो नाना के पास 100 आम थे! 100 में से 37 गए, तो 63 बचे। तुम दो बार जाँचते हो। उत्तर सही है, और इस बार तुम्हें पता है क्यों।'),
        lesson: L('When something feels hard, your brain is growing, like a muscle lifting something heavy. A break and a new way, like drawing, can open a locked sum.',
          'जब कुछ कठिन लगता है, तब दिमाग़ बढ़ रहा होता है, जैसे भारी चीज़ उठाने से मांसपेशी मज़बूत होती है। थोड़ा आराम और नया तरीका, जैसे चित्र बनाना, बंद सवाल को खोल सकता है।'),
        reflection: {
          q: L('Which new way could you try on a hard sum?', 'कठिन सवाल पर तुम कौन-सा नया तरीका आज़मा सकते हो?'),
          options: [
            L('Draw a picture of it.', 'उसका चित्र बनाना।'),
            L('Break it into small steps.', 'उसे छोटे-छोटे कदमों में बाँटना।'),
            L('Read it aloud slowly.', 'उसे धीरे-धीरे ज़ोर से पढ़ना।'),
          ],
        },
      },
      precise: {
        end: true,
        text: L('You write: “I know there are 4 baskets of 25. I do not know what to do first.” Didi smiles. “Good question! What do you need first, all the mangoes or the sold ones?” “All of them!” you say. 100, then 100 minus 37. It is 63!',
          'तुम लिखते हो: “मुझे पता है कि 25-25 आमों की 4 टोकरियाँ हैं। पता नहीं पहले क्या करूँ।” दीदी मुस्कुराती है। “बढ़िया सवाल! पहले क्या चाहिए, सारे आम या बिके हुए आम?” “सारे आम!” तुम कहते हो। 100, फिर 100 में से 37। उत्तर 63!'),
        lesson: L('A clear question is half the answer. “I am stuck on this step” lets someone help you think, without doing it for you.',
          'साफ़ सवाल आधा उत्तर होता है। “मैं इस कदम पर अटका हूँ” कहने से कोई तुम्हें सोचने में मदद कर सकता है, तुम्हारी जगह हल किए बिना।'),
        reflection: {
          q: L('What makes a good question when you are stuck?', 'अटकने पर अच्छा सवाल कैसा होता है?'),
          options: [
            L('Saying what I already know.', 'जो पता है, वह बताना।'),
            L('Saying exactly where I got stuck.', 'ठीक-ठीक बताना कि कहाँ अटका।'),
            L('Asking for a hint, not the answer.', 'उत्तर नहीं, इशारा माँगना।'),
          ],
        },
      },
    },
  },
  {
    id: 'story.lost', icon: '🎡', grade: 4, strand: 't',
    title: L('Lost at the mela', 'मेले में बिछड़ गए'),
    blurb: L('One moment Papa\'s hand was there. Now there are only strangers and loud music.', 'अभी-अभी पापा का हाथ पकड़ा था। अब चारों ओर अनजान लोग हैं और तेज़ संगीत।'),
    place: L('The village mela, evening crowd', 'गाँव का मेला, शाम की भीड़'),
    start: 'start',
    nodes: {
      start: {
        text: L('You stopped to watch a man twisting balloons into animals. When you turn around, Papa and Didi are gone. So many legs, so much noise. Your chest goes tight and tears come fast.',
          'तुम गुब्बारों से जानवर बनाते एक आदमी को देखने रुक गए थे। मुड़कर देखते हो तो पापा और दीदी नहीं दिखते। चारों ओर बस पैर ही पैर और शोर। सीना कस जाता है और आँसू तेज़ी से आने लगते हैं।'),
        choices: [
          { label: L('Stop. Stand still and take three slow breaths.', 'रुको। एक जगह खड़े रहो और तीन धीमी साँसें लो।'), next: 'still' },
          { label: L('Run through the crowd to find them.', 'उन्हें ढूँढने भीड़ में दौड़ पड़ो।'), next: 'run' },
          { label: L('Sit down where you are and cry.', 'वहीं बैठकर रोने लगो।'), next: 'cry' },
        ],
      },
      still: {
        text: L('You stay by the balloon man, where Papa last saw you. Breathe in, breathe out. Your heart slows. You remember Papa\'s rule: “If we get separated, stay where you are and ask a helper.”',
          'तुम गुब्बारे वाले के पास ही रुकते हो, जहाँ पापा ने तुम्हें आख़िरी बार देखा था। साँस अंदर, साँस बाहर। धड़कन धीमी होती है। पापा का नियम याद आता है: “अगर हम बिछड़ जाएँ, तो वहीं रुकना और किसी मददगार से पूछना।”'),
        choices: [
          { label: L('Ask a mother who is holding her children\'s hands.', 'उस माँ से पूछो जो अपने बच्चों का हाथ पकड़े है।'), next: 'mother' },
          { label: L('Ask the balloon man at his stall.', 'अपनी दुकान पर खड़े गुब्बारे वाले से पूछो।'), next: 'stall' },
        ],
      },
      run: {
        text: L('You run past the swings and the jalebi stalls. Everything looks the same. Now you are far from the balloon man, and you do not know the way back. You stop, panting.',
          'तुम झूलों और जलेबी की दुकानों के पास से दौड़ते जाते हो। सब एक जैसा दिखता है। अब तुम गुब्बारे वाले से बहुत दूर हो, और लौटने का रास्ता नहीं पता। तुम हाँफते हुए रुकते हो।'),
        choices: [
          { label: L('Look for the police help desk or the big announcement tent.', 'पुलिस सहायता केंद्र या घोषणा वाला बड़ा तंबू ढूँढो।'), next: 'desk' },
          { label: L('Keep running. They must be close.', 'दौड़ते रहो। वे पास ही होंगे।'), next: 'farther' },
        ],
      },
      cry: {
        text: L('You sit on the dusty ground and cry. Then an aunty with two small girls bends down. “Beta, are you lost? What is your name? Where did you last see your papa?”',
          'तुम धूल भरी ज़मीन पर बैठकर रोने लगते हो। तभी दो छोटी बच्चियों वाली एक आंटी झुकती हैं। “बेटा, खो गए हो? तुम्हारा नाम क्या है? पापा को आख़िरी बार कहाँ देखा था?”'),
        choices: [
          { label: L('Wipe your eyes and tell her your name and where you got lost.', 'आँसू पोंछो और अपना नाम और बिछड़ने की जगह बताओ।'), next: 'back' },
          { label: L('Try to say Papa\'s phone number, but it will not come.', 'पापा का फ़ोन नंबर बताने की कोशिश करो, पर याद नहीं आता।'), next: 'nonumber' },
        ],
      },
      mother: {
        end: true,
        text: L('The mother keeps you beside her children. You tell her Papa\'s number slowly, digit by digit, the way you practised at home. She calls, and Papa answers at once. Soon he is lifting you high.',
          'वह माँ तुम्हें अपने बच्चों के पास रखती है। तुम धीरे-धीरे, एक-एक अंक करके पापा का नंबर बताते हो, जैसे घर पर अभ्यास किया था। वह फ़ोन करती है, और पापा तुरंत उठा लेते हैं। जल्दी ही वे तुम्हें गोद में उठा लेते हैं।'),
        lesson: L('Staying calm, staying put and choosing a safe helper is the fastest way home. Good helpers are a mother with children, a shopkeeper at a counter, or a police help desk.',
          'शांत रहना, एक जगह रुकना और सुरक्षित मददगार चुनना, घर लौटने का सबसे तेज़ रास्ता है। अच्छे मददगार हैं: बच्चों वाली माँ, काउंटर पर बैठा दुकानदार, या पुलिस सहायता केंद्र।'),
        reflection: {
          q: L('Which helpers could you ask if you get lost?', 'खो जाने पर तुम किन मददगारों से पूछ सकते हो?'),
          options: [
            L('A mother with children.', 'बच्चों वाली माँ से।'),
            L('A shopkeeper at a counter.', 'काउंटर वाले दुकानदार से।'),
            L('A police or help desk.', 'पुलिस या सहायता केंद्र से।'),
          ],
        },
      },
      stall: {
        end: true,
        text: L('The balloon man lets you stand inside his stall, where everyone can see you. He sends his helper boy to the announcement tent. Soon the loudspeaker calls your name, “near the balloon stall”. Papa comes running.',
          'गुब्बारे वाला तुम्हें अपनी दुकान के अंदर खड़ा कर लेता है, जहाँ सब तुम्हें देख सकें। वह अपने छोटे सहायक को घोषणा वाले तंबू भेजता है। जल्दी ही लाउडस्पीकर पर तुम्हारा नाम गूँजता है, “गुब्बारे की दुकान के पास”। पापा दौड़ते हुए आते हैं।'),
        lesson: L('Your family will come back to the place where you got lost. Stay there with a helper at a counter. Do not walk off with anyone; let the helper call for you.',
          'घरवाले वहीं लौटकर ढूँढेंगे जहाँ तुम बिछड़े थे। वहीं किसी काउंटर वाले मददगार के पास रुको। किसी के साथ कहीं चल मत देना; मददगार को ही बुलवाने देना।'),
        reflection: {
          q: L('Why is it smart to stay where you got lost?', 'बिछड़ने की जगह पर ही रुकना समझदारी क्यों है?'),
          options: [
            L('My family will come back there.', 'घरवाले वहीं लौटेंगे।'),
            L('Running makes me harder to find.', 'दौड़ने से मुझे ढूँढना मुश्किल होता है।'),
            L('Standing still helps me think.', 'रुकने से मैं सोच पाता हूँ।'),
          ],
        },
      },
      desk: {
        end: true,
        text: L('You spot a tent with a big sign and a lady police constable at a table. You walk straight to her. She gives you water, writes your name and Papa\'s, and makes an announcement. Papa soon arrives. She smiles. “He came straight to the right place.”',
          'तुम्हें बड़े बोर्ड वाला एक तंबू दिखता है, जहाँ एक महिला पुलिस सिपाही मेज़ पर बैठी हैं। तुम सीधे उनके पास जाते हो। वे पानी देती हैं, तुम्हारा और पापा का नाम लिखती हैं, और घोषणा करवाती हैं। पापा जल्दी पहुँच जाते हैं। वे मुस्कुराती हैं, “यह सीधे सही जगह आया।”'),
        lesson: L('Running can take you farther away, but you can always stop and start again. Melas have help desks just for lost children. Look for the sign and go there.',
          'दौड़ने से तुम और दूर जा सकते हो, पर कभी भी रुककर फिर से शुरू कर सकते हो। मेलों में खोए बच्चों के लिए सहायता केंद्र होते हैं। बोर्ड ढूँढो और वहीं जाओ।'),
        reflection: {
          q: L('What is the first thing to do when you notice you are lost?', 'खो जाने का पता चलते ही सबसे पहले क्या करना चाहिए?'),
          options: [
            L('Stop and breathe.', 'रुककर साँस लेना।'),
            L('Look for a help desk or a sign.', 'सहायता केंद्र या बोर्ड ढूँढना।'),
            L('Ask a safe helper.', 'किसी सुरक्षित मददगार से पूछना।'),
          ],
        },
      },
      farther: {
        end: true,
        text: L('You run all the way to the big gate. A guard sees your face and takes you to the help desk. Papa was searching near the balloon stall all along. After a long, worried hour he finds you and hugs you tight.',
          'तुम दौड़ते-दौड़ते बड़े गेट तक पहुँच जाते हो। एक चौकीदार तुम्हारा चेहरा देखकर तुम्हें सहायता केंद्र ले जाता है। पापा इतनी देर गुब्बारे की दुकान के पास ढूँढ रहे थे। एक लंबे, चिंता भरे घंटे के बाद वे तुम्हें पाते हैं और कसकर गले लगा लेते हैं।'),
        lesson: L('When we are scared, our legs want to run. But running in a crowd makes the search harder. Stopping, even late, and asking a safe helper brings families back together.',
          'डर लगने पर पैर दौड़ना चाहते हैं। पर भीड़ में दौड़ने से ढूँढना मुश्किल हो जाता है। देर से ही सही, रुककर सुरक्षित मददगार से पूछना परिवार को फिर मिलाता है।'),
        reflection: {
          q: L('What would you tell your legs next time?', 'अगली बार तुम अपने पैरों से क्या कहोगे?'),
          options: [
            L('“Stop. Stay here.”', '“रुको। यहीं ठहरो।”'),
            L('“Do not run. Walk to a help desk.”', '“दौड़ो मत। सहायता केंद्र तक चलो।”'),
            L('“First breathe, then decide.”', '“पहले साँस, फिर फ़ैसला।”'),
          ],
        },
      },
      back: {
        end: true,
        text: L('You wipe your eyes and tell her your name. “I was near the balloon man.” Holding your hand and her girls\' hands, she walks you back. Papa is there, calling your name. He picks you up. “You helped us find you.”',
          'तुम आँसू पोंछकर अपना नाम बताते हो। “मैं गुब्बारे वाले के पास था।” आंटी तुम्हारा और अपनी बच्चियों का हाथ पकड़कर तुम्हें वापस ले जाती हैं। पापा वहीं हैं, तुम्हारा नाम पुकार रहे हैं। वे तुम्हें गोद में उठा लेते हैं। “तुमने हमें ढूँढने में मदद की।”'),
        lesson: L('Crying when you are lost is natural. What helps is what you do next: tell a safe helper your name and where you got lost.',
          'खो जाने पर रोना स्वाभाविक है। मदद इससे होती है कि आगे क्या करते हो: किसी सुरक्षित मददगार को अपना नाम और बिछड़ने की जगह बताओ।'),
        reflection: {
          q: L('What three things should you be able to tell a helper?', 'मददगार को तुम्हें कौन-सी तीन बातें बतानी आनी चाहिए?'),
          options: [
            L('My full name.', 'अपना पूरा नाम।'),
            L('Papa\'s or Amma\'s phone number.', 'पापा या अम्मा का फ़ोन नंबर।'),
            L('Where I last saw my family.', 'घरवालों को आख़िरी बार कहाँ देखा।'),
          ],
        },
      },
      nonumber: {
        end: true,
        text: L('The numbers get mixed up in your head. The aunty says, “Never mind, beta,” and takes you to the help desk. After an announcement, Papa comes. That night he turns his number into a little song, and you sing it until you know it in your sleep.',
          'दिमाग़ में अंक उलझ जाते हैं। आंटी कहती हैं, “कोई बात नहीं, बेटा,” और तुम्हें सहायता केंद्र ले जाती हैं। घोषणा होती है, और पापा आ जाते हैं। उस रात पापा अपने नंबर को एक छोटा गाना बना देते हैं, और तुम उसे तब तक गाते हो जब तक नींद में भी याद न हो जाए।'),
        lesson: L('Forgetting when you are scared happens to everyone. That is why we practise important things, like a parent\'s phone number, until they are as easy as a song.',
          'डर में भूल जाना सबके साथ होता है। इसीलिए ज़रूरी बातें, जैसे माता-पिता का फ़ोन नंबर, तब तक दोहराते हैं जब तक वे गाने जितनी आसान न हो जाएँ।'),
        reflection: {
          q: L('How could you learn an important number by heart?', 'कोई ज़रूरी नंबर तुम ज़ुबानी कैसे याद कर सकते हो?'),
          options: [
            L('Turn it into a song.', 'उसे गाना बनाकर।'),
            L('Say it every night before sleeping.', 'हर रात सोने से पहले बोलकर।'),
            L('Also keep it on a card in my pocket.', 'जेब में रखे कार्ड पर भी लिखकर।'),
          ],
        },
      },
    },
  },
  {
    id: 'story.vase', icon: '🏺', grade: 4, strand: 'g',
    title: L('Nani\'s blue vase', 'नानी का नीला फूलदान'),
    blurb: L('You were playing ball inside Nani\'s house. Now her blue vase lies in pieces.', 'तुम नानी के घर के अंदर गेंद खेल रहे थे। अब उनका नीला फूलदान टुकड़ों में पड़ा है।'),
    place: L('Nani\'s house, summer holidays', 'नानी का घर, गर्मी की छुट्टियाँ'),
    start: 'start',
    nodes: {
      start: {
        text: L('Nani said, “No ball games inside.” But it was so hot outside. One bounce goes too high, and her blue vase falls from the shelf. Crash! Nana is asleep, Nani is at the temple, and little Chintu is staring at you.',
          'नानी ने कहा था, “घर के अंदर गेंद मत खेलना।” पर बाहर बहुत गर्मी थी। गेंद एक बार ज़्यादा ऊँची उछलती है, और उनका नीला फूलदान शेल्फ़ से गिर जाता है। छन्न! नाना सो रहे हैं, नानी मंदिर गई हैं, और छोटा ममेरा भाई चिंटू तुम्हें देखे जा रहा है।'),
        choices: [
          { label: L('Keep Chintu away, sweep up the pieces, and wait for Nani.', 'चिंटू को दूर रखो, टुकड़े झाड़ू से समेटो, और नानी का इंतज़ार करो।'), next: 'sweep' },
          { label: L('Push the pieces under the sofa.', 'टुकड़ों को सोफ़े के नीचे खिसका दो।'), next: 'hide' },
          { label: L('Say Chintu did it.', 'कह दो कि चिंटू ने तोड़ा।'), next: 'blame' },
        ],
      },
      sweep: {
        text: L('You get the broom and keep your fingers away from the sharp edges. Your hands are shaking. Then the gate creaks. Nani is home, and your heart sinks to your feet.',
          'तुम झाड़ू लाते हो और उँगलियाँ नुकीले किनारों से दूर रखते हो। हाथ काँप रहे हैं। तभी गेट चरमराता है। नानी आ गई हैं, और तुम्हारा दिल धक से बैठ जाता है।'),
        choices: [
          { label: L('Go to her first: “Nani, I broke your vase. I am sorry.”', 'पहले खुद उनके पास जाओ: “नानी, मुझसे आपका फूलदान टूट गया। माफ़ कर दीजिए।”'), next: 'truth' },
          { label: L('Wait for her to notice and ask.', 'इंतज़ार करो कि वे खुद देखें और पूछें।'), next: 'noticed' },
        ],
      },
      hide: {
        text: L('You push the pieces under the sofa with your foot. In the evening Nani looks at the empty shelf. “Has anyone seen my blue vase? Your Nana gave it to me long ago.”',
          'तुम पैर से टुकड़े सोफ़े के नीचे सरका देते हो। शाम को नानी खाली शेल्फ़ देखती हैं। “किसी ने मेरा नीला फूलदान देखा? बहुत पहले तुम्हारे नाना ने दिया था।”'),
        choices: [
          { label: L('Your face goes hot. Tell her now.', 'चेहरा गरम हो जाता है। अभी बता दो।'), next: 'late' },
          { label: L('Say, “Maybe the cat knocked it down.”', 'कहो, “शायद बिल्ली ने गिरा दिया होगा।”'), next: 'cat' },
        ],
      },
      blame: {
        text: L('When Nani comes home you say, “Chintu did it!” Chintu is only five. His lip begins to shake, and big tears roll down. He looks at you as if you have taken something from him.',
          'नानी के आते ही तुम कहते हो, “चिंटू ने तोड़ा!” चिंटू बस पाँच साल का है। उसका होंठ काँपने लगता है, और बड़े-बड़े आँसू बहने लगते हैं। वह तुम्हें ऐसे देखता है जैसे तुमने उससे कुछ छीन लिया हो।'),
        choices: [
          { label: L('Stop and say, “No. It was me. Sorry, Chintu.”', 'रुको और कहो, “नहीं। मुझसे टूटा। सॉरी, चिंटू।”'), next: 'takeback' },
          { label: L('Stay quiet and let Nani scold Chintu.', 'चुप रहो और नानी को चिंटू को डाँटने दो।'), next: 'chintu' },
        ],
      },
      truth: {
        end: true,
        text: L('Nani is sad, and she says so. Then she sees the swept floor and Chintu safe on the bed. “You told me first, and you kept the glass away from little feet.” Together you plant a money plant in its unbroken base.',
          'नानी दुखी हैं, और यह कहती भी हैं। फिर वे साफ़ फ़र्श और पलंग पर सुरक्षित बैठे चिंटू को देखती हैं। “तुमने पहले खुद बताया, और काँच को छोटे पैरों से दूर रखा।” तुम दोनों मिलकर फूलदान के साबुत निचले हिस्से में मनी प्लांट लगाते हो।'),
        lesson: L('Telling the truth before anyone asks takes real courage. A mistake is something you did, not who you are, and helping to fix it makes it smaller.',
          'किसी के पूछने से पहले सच बताना असली हिम्मत है। गलती वह है जो तुमसे हुई, वह नहीं जो तुम हो। उसे ठीक करने में हाथ बँटाने से वह छोटी हो जाती है।'),
        reflection: {
          q: L('Which part was the bravest?', 'सबसे बहादुरी वाला हिस्सा कौन-सा था?'),
          options: [
            L('Saying it before she asked.', 'उनके पूछने से पहले बताना।'),
            L('Saying sorry without excuses.', 'बिना बहाने माफ़ी माँगना।'),
            L('Helping to make it right.', 'चीज़ ठीक करने में मदद करना।'),
          ],
        },
      },
      noticed: {
        end: true,
        text: L('Nani sees the broom and the empty shelf. “What happened?” You tell her everything. She is sad about the vase, but says, “Thank you for cleaning so carefully. Next time, come and tell me yourself. Waiting only makes it heavier.”',
          'नानी झाड़ू और खाली शेल्फ़ देखती हैं। “क्या हुआ?” तुम सब बता देते हो। फूलदान का उन्हें दुख है, पर वे कहती हैं, “इतने ध्यान से सफ़ाई करने के लिए शाबाश। अगली बार खुद आकर बताना। इंतज़ार करने से बोझ बढ़ता ही है।”'),
        lesson: L('You cleaned up safely and told the truth when asked. Going to tell first is the next brave step, and it makes the waiting much shorter.',
          'तुमने ध्यान से सफ़ाई की और पूछने पर सच बताया। अगला बहादुरी का कदम है खुद जाकर पहले बताना, इससे इंतज़ार बहुत छोटा हो जाता है।'),
        reflection: {
          q: L('Why does waiting to be asked feel so heavy?', 'पूछे जाने का इंतज़ार इतना भारी क्यों लगता है?'),
          options: [
            L('I keep thinking about it.', 'मैं बार-बार उसी के बारे में सोचता हूँ।'),
            L('I am scared of that moment.', 'उस पल से डर लगता है।'),
            L('The truth wants to come out.', 'सच बाहर आना चाहता है।'),
          ],
        },
      },
      late: {
        end: true,
        text: L('“Nani, I broke it. I hid the pieces under the sofa.” Your voice cracks. “I am sad about my vase,” Nani says, “but glad you told me. Hidden glass could cut someone\'s foot.” Together you wrap the pieces in newspaper.',
          '“नानी, मुझसे टूटा। मैंने टुकड़े सोफ़े के नीचे छिपा दिए।” आवाज़ भर्रा जाती है। “फूलदान का दुख है,” नानी कहती हैं, “पर अच्छा लगा कि तुमने बताया। छिपा काँच किसी का पैर काट सकता था।” तुम दोनों मिलकर टुकड़ों को अख़बार में लपेटते हो।'),
        lesson: L('It is never too late to tell the truth. Hiding a mistake can make a new problem, but telling it, even late, starts the fixing.',
          'सच बताने में कभी देर नहीं होती। गलती छिपाने से नई परेशानी बन सकती है, पर देर से ही सही, बताने से सुधार शुरू हो जाता है।'),
        reflection: {
          q: L('What could you do sooner next time?', 'अगली बार तुम क्या जल्दी कर सकते हो?'),
          options: [
            L('Tell right away.', 'तुरंत बता दूँगा।'),
            L('Clean up safely first.', 'पहले ध्यान से सफ़ाई करूँगा।'),
            L('Ask a grown-up for help.', 'किसी बड़े से मदद माँगूँगा।'),
          ],
        },
      },
      cat: {
        end: true,
        text: L('Nani looks at the sofa, then at you, and says nothing. At dinner the untrue sentence sits in your stomach like a stone. At bedtime you whisper, “Nani, it was not the cat. It was me.” She strokes your hair.',
          'नानी सोफ़े को देखती हैं, फिर तुम्हें, और कुछ नहीं कहतीं। रात के खाने पर वह झूठा वाक्य पेट में पत्थर की तरह पड़ा रहता है। सोते समय तुम धीरे से कहते हो, “नानी, बिल्ली ने नहीं, मैंने तोड़ा था।” वे तुम्हारे बालों में हाथ फेरती हैं।'),
        lesson: L('A small untrue sentence can feel heavier than a broken vase. The good news is that you can always put it down by saying the true one.',
          'एक छोटा झूठा वाक्य टूटे फूलदान से भी भारी लग सकता है। अच्छी बात यह है कि सच्चा वाक्य कहकर तुम उसे कभी भी उतार सकते हो।'),
        reflection: {
          q: L('What makes it easier to tell the truth?', 'सच बताना किससे आसान होता है?'),
          options: [
            L('Remembering that they love me.', 'यह याद रखने से कि वे मुझसे प्यार करते हैं।'),
            L('Saying it quickly, in one sentence.', 'एक ही वाक्य में जल्दी कह देने से।'),
            L('Thinking how light I will feel after.', 'यह सोचने से कि बाद में कितना हल्का लगेगा।'),
          ],
        },
      },
      takeback: {
        end: true,
        text: L('Your voice shakes. “No, Nani. It was me. Sorry, Chintu.” The room goes still. Then Nani puts one hand on Chintu\'s head and one on yours. “Taking back your words is harder than breaking a vase,” she says. “You did the harder thing.”',
          'तुम्हारी आवाज़ काँपती है। “नहीं, नानी। मुझसे टूटा। सॉरी, चिंटू।” कमरे में सन्नाटा छा जाता है। फिर नानी एक हाथ चिंटू के सिर पर रखती हैं और एक तुम्हारे सिर पर। “अपनी बात वापस लेना फूलदान तोड़ने से कठिन है,” वे कहती हैं। “तुमने कठिन काम किया।”'),
        lesson: L('Everyone says a wrong thing when they are scared. Taking it back quickly, and saying sorry to the person you hurt, fixes two mistakes at once.',
          'डर में हर कोई कभी गलत बात कह देता है। उसे जल्दी वापस लेना, और जिसे दुख पहुँचाया उससे माफ़ी माँगना, दो गलतियाँ एक साथ ठीक कर देता है।'),
        reflection: {
          q: L('How can you say sorry to someone you blamed?', 'जिस पर दोष डाला, उससे माफ़ी कैसे माँगें?'),
          options: [
            L('Say, “It was me, not you.”', 'कहो, “तुमने नहीं, मैंने किया।”'),
            L('Tell the grown-up the truth too.', 'बड़ों को भी सच बताओ।'),
            L('Do something kind for them.', 'उसके लिए कुछ अच्छा करो।'),
          ],
        },
      },
      chintu: {
        end: true,
        text: L('Nani scolds Chintu, and he cries himself to sleep. You are not in trouble, but you do not feel free. Next morning Chintu will not play with you. At lunch you put down your roti. “Nani, Chintu, it was me. I am sorry.”',
          'नानी चिंटू को डाँटती हैं, और वह रोते-रोते सो जाता है। तुम बच गए, पर मन हल्का नहीं। अगली सुबह चिंटू तुम्हारे साथ नहीं खेलता। दोपहर के खाने पर तुम रोटी रख देते हो। “नानी, चिंटू, फूलदान मुझसे टूटा था। मुझे माफ़ कर दो।”'),
        lesson: L('When someone else is blamed for our mistake, the trouble does not go away; it only moves onto them. The truth, even a day late, gives back what was taken.',
          'जब हमारी गलती का दोष किसी और पर जाता है, परेशानी खत्म नहीं होती, बस उस पर चली जाती है। देर से ही सही, सच उसे वह लौटा देता है जो उससे छिन गया था।'),
        reflection: {
          q: L('How do you think Chintu felt?', 'तुम्हें क्या लगता है, चिंटू को कैसा लगा?'),
          options: [
            L('Sad and confused.', 'दुखी और उलझा हुआ।'),
            L('Alone, because no one believed him.', 'अकेला, क्योंकि किसी ने उसकी बात नहीं मानी।'),
            L('Lighter, once the truth came out.', 'हल्का, जब सच सामने आया।'),
          ],
        },
      },
    },
  },
  {
    id: 'story.teased', icon: '🧢', grade: 4, strand: 'h',
    title: L('When they laughed at Sonu', 'जब सब सोनू पर हँसे'),
    blurb: L('Some children copy the new boy\'s way of talking and laugh at his big shirt. Then they look at you.', 'कुछ बच्चे नए लड़के के बोलने की नकल करते हैं और उसकी ढीली कमीज़ पर हँसते हैं। फिर वे तुम्हारी ओर देखते हैं।'),
    place: L('The classroom, before the bell', 'घंटी से पहले, कक्षा में'),
    start: 'start',
    nodes: {
      start: {
        text: L('Sonu is new. He comes from a village near the hills, his Hindi has a different tune, and his shirt is his brother\'s, too big for him. When he reads aloud, Rohit copies him in a silly voice. Some children laugh. Sonu stares at the floor.',
          'सोनू नया है। वह पहाड़ों के पास के एक गाँव से आया है, उसकी हिंदी की धुन थोड़ी अलग है, और उसकी कमीज़ बड़े भाई की है, उस पर ढीली। जब वह ज़ोर से पढ़ता है, रोहित अजीब आवाज़ में उसकी नकल करता है। कुछ बच्चे हँस पड़ते हैं। सोनू ज़मीन देखने लगता है।'),
        choices: [
          { label: L('Laugh a little, so they do not laugh at you.', 'थोड़ा हँस दो, ताकि वे तुम पर न हँसें।'), next: 'laugh' },
          { label: L('Say calmly, “Stop. That is not funny.”', 'शांति से कहो, “बस करो। इसमें कुछ मज़ेदार नहीं है।”'), next: 'speak' },
          { label: L('Stay quiet now, but sit with Sonu at lunch.', 'अभी चुप रहो, पर लंच में सोनू के पास बैठो।'), next: 'lunch' },
        ],
      },
      laugh: {
        text: L('You laugh a small laugh. Rohit grins as if you are on his team. Sonu looks up, sees you, and his eyes go shiny. Your laugh tastes bitter.',
          'तुम हल्का-सा हँस देते हो। रोहित ऐसे मुस्कुराता है जैसे तुम उसकी टीम में हो। सोनू नज़र उठाकर तुम्हें देखता है, और उसकी आँखें नम हो जाती हैं। तुम्हारी हँसी कड़वी लगती है।'),
        choices: [
          { label: L('At break, go to Sonu and say sorry.', 'ब्रेक में सोनू के पास जाकर सॉरी बोलो।'), next: 'sorry' },
          { label: L('Keep laughing along with Rohit\'s group.', 'रोहित के ग्रुप के साथ हँसते रहो।'), next: 'yourturn' },
        ],
      },
      yourturn: {
        text: L('A week later the group finds a new joke: you. They copy how you say “r” and laugh at your squeaky voice. Your face burns and tears push up. From the corner of your eye, you see Sonu watching.',
          'एक हफ़्ते बाद ग्रुप को नया मज़ाक मिल जाता है: तुम। वे तुम्हारे “र” बोलने की नकल करते हैं और तुम्हारी पतली आवाज़ पर हँसते हैं। चेहरा जलने लगता है और आँसू उमड़ आते हैं। आँख के कोने से तुम देखते हो कि सोनू देख रहा है।'),
        choices: [
          { label: L('Take a breath and say, “Yes, that is how I talk. Find a better joke.”', 'साँस लो और कहो, “हाँ, मैं ऐसे ही बोलता हूँ। कोई अच्छा मज़ाक ढूँढो।”'), next: 'calm' },
          { label: L('Go to Ma\'am and tell her exactly what is happening.', 'मैडम के पास जाओ और ठीक-ठीक बताओ कि क्या हो रहा है।'), next: 'tellme' },
        ],
      },
      speak: {
        text: L('The class goes quiet. Your heart is banging and your voice shook a little, but you said it. Rohit shrugs. “Arre, we are only joking.”',
          'कक्षा में सन्नाटा छा जाता है। दिल ज़ोर-ज़ोर से धड़क रहा है और आवाज़ थोड़ी काँपी, पर तुमने कह दिया। रोहित कंधे उचकाता है। “अरे, हम तो बस मज़ाक कर रहे थे।”'),
        choices: [
          { label: L('Say, “A joke is funny for everyone. Sonu is not laughing.”', 'कहो, “मज़ाक वह है जिस पर सब हँसें। सोनू तो नहीं हँस रहा।”'), next: 'stand' },
          { label: L('After class, tell Ma\'am too, so it does not keep happening.', 'कक्षा के बाद मैडम को भी बताओ, ताकि यह बार-बार न हो।'), next: 'teacher' },
        ],
      },
      lunch: {
        text: L('At lunch Sonu sits alone under the tree. You sit beside him. Slowly he tells you about the hills, the river and his two goats. He can even make a whistle from a leaf!',
          'लंच में सोनू पेड़ के नीचे अकेला बैठा है। तुम उसके पास बैठ जाते हो। धीरे-धीरे वह पहाड़ों, नदी और अपनी दो बकरियों के बारे में बताता है। वह तो पत्ते से सीटी भी बजा लेता है!'),
        choices: [
          { label: L('Ask him to teach your friends the leaf whistle.', 'उससे कहो कि तुम्हारे दोस्तों को भी पत्ते वाली सीटी सिखाए।'), next: 'include' },
          { label: L('Next time Rohit starts, say, “Stop. That is not funny.”', 'अगली बार रोहित शुरू करे, तो कहो, “बस करो। इसमें कुछ मज़ेदार नहीं है।”'), next: 'speak' },
        ],
      },
      sorry: {
        end: true,
        text: L('At break you find Sonu at the water tap. “Sorry I laughed,” you say. “It was not funny. I just did not want them to laugh at me.” Sonu nods slowly. “Everyone is scared of that.” The next day you share a bench.',
          'ब्रेक में सोनू पानी के नल के पास मिलता है। “सॉरी, मैं हँसा,” तुम कहते हो। “वह मज़ेदार नहीं था। मैं बस नहीं चाहता था कि वे मुझ पर हँसें।” सोनू धीरे से सिर हिलाता है। “इसी से तो सब डरते हैं।” अगले दिन तुम दोनों एक ही बेंच पर बैठते हो।'),
        lesson: L('Many people laugh along to stay safe. Saying sorry, and saying why, takes more courage than the laugh did, and it can start a friendship.',
          'बहुत लोग खुद को बचाने के लिए साथ में हँस देते हैं। माफ़ी माँगना और कारण बताना उस हँसी से ज़्यादा हिम्मत माँगता है, और इससे दोस्ती शुरू हो सकती है।'),
        reflection: {
          q: L('Why do people sometimes laugh along when someone is teased?', 'किसी को चिढ़ाया जाए तो लोग कभी-कभी साथ में क्यों हँस देते हैं?'),
          options: [
            L('They are scared of being next.', 'उन्हें डर होता है कि अगली बारी उनकी होगी।'),
            L('They want to fit in.', 'वे सबके साथ घुलना-मिलना चाहते हैं।'),
            L('They do not stop to think how it feels.', 'वे रुककर नहीं सोचते कि कैसा लगता होगा।'),
          ],
        },
      },
      calm: {
        end: true,
        text: L('You take one slow breath. “Yes, that is how I talk. Find a better joke.” Then you go and sit with Sonu, and the laughing fades. Sonu says softly, “Now you know how it feels.” You nod. “Now I know. Sorry.”',
          'तुम एक धीमी साँस लेते हो। “हाँ, मैं ऐसे ही बोलता हूँ। कोई अच्छा मज़ाक ढूँढो।” फिर तुम जाकर सोनू के पास बैठ जाते हो, और हँसी धीमी पड़ जाती है। सोनू धीरे से कहता है, “अब पता चला कैसा लगता है।” तुम सिर हिलाते हो। “हाँ, पता चला। सॉरी।”'),
        lesson: L('You do not have to cry or fight. A calm sentence and a walk to a friend take the fun out of teasing. Their laugh does not decide your worth.',
          'रोना या लड़ना ज़रूरी नहीं। एक शांत वाक्य और किसी दोस्त के पास चले जाना, चिढ़ाने का मज़ा खत्म कर देता है। उनकी हँसी तय नहीं करती कि तुम कितने अच्छे हो।'),
        reflection: {
          q: L('What can you say when someone teases you?', 'कोई चिढ़ाए तो तुम क्या कह सकते हो?'),
          options: [
            L('“That is how I am. So what?”', '“मैं ऐसा ही हूँ। तो?”'),
            L('“That is not funny. Stop.”', '“यह मज़ेदार नहीं है। बस करो।”'),
            L('Nothing. I walk over to a friend.', 'कुछ नहीं। मैं किसी दोस्त के पास चला जाऊँगा।'),
          ],
        },
      },
      tellme: {
        end: true,
        text: L('You go to Ma\'am with wet eyes but clear words. “Ma\'am, they keep copying how I talk. They did it to Sonu too.” “Thank you for telling me,” she says. “In my class, nobody is laughed at for how they speak.” Soon the copying stops.',
          'तुम मैडम के पास जाते हो। आँखें नम हैं, पर बात साफ़ है: “मैडम, वे बार-बार मेरे बोलने की नकल करते हैं। सोनू के साथ भी किया था।” “बताने के लिए धन्यवाद,” वे कहती हैं। “मेरी कक्षा में किसी के बोलने के तरीके पर कोई नहीं हँसेगा।” जल्दी ही नकल बंद हो जाती है।'),
        lesson: L('If you are being teased, telling a grown-up is brave, not weak. You deserve to feel safe and respected, the same as everyone else.',
          'अगर कोई तुम्हें चिढ़ा रहा है, तो किसी बड़े को बताना बहादुरी है, कमज़ोरी नहीं। सुरक्षित और सम्मानित महसूस करना तुम्हारा भी उतना ही हक़ है जितना सबका।'),
        reflection: {
          q: L('What can you tell yourself when someone laughs at you?', 'जब कोई तुम पर हँसे, तब तुम खुद से क्या कह सकते हो?'),
          options: [
            L('“Their laugh does not decide who I am.”', '“उनकी हँसी तय नहीं करती कि मैं कौन हूँ।”'),
            L('“I can ask for help.”', '“मैं मदद माँग सकता हूँ।”'),
            L('“Many people like me just as I am.”', '“बहुत लोग मुझे ऐसे ही पसंद करते हैं।”'),
          ],
        },
      },
      stand: {
        end: true,
        text: L('Rohit looks a little embarrassed and sits down. Sonu reads the rest of the page, slowly at first, then faster. When he finishes, you clap, and two more children clap too. At break Sonu shares his roasted chana with you.',
          'रोहित थोड़ा झेंपकर बैठ जाता है। सोनू बाकी पन्ना पढ़ता है, पहले धीरे, फिर तेज़। जब वह खत्म करता है, तुम ताली बजाते हो, और दो और बच्चे भी ताली बजाते हैं। ब्रेक में सोनू अपने भुने चने तुम्हारे साथ बाँटता है।'),
        lesson: L('Standing up for someone does not need shouting or hitting. One calm, true sentence can change what a whole room thinks is funny.',
          'किसी के लिए खड़े होने को चिल्लाना या मारना ज़रूरी नहीं। एक शांत, सच्चा वाक्य पूरी कक्षा की सोच बदल सकता है कि मज़ेदार क्या है।'),
        reflection: {
          q: L('What made your words strong?', 'तुम्हारे शब्दों को किसने मज़बूत बनाया?'),
          options: [
            L('They were calm.', 'वे शांत थे।'),
            L('They were true.', 'वे सच्चे थे।'),
            L('I said them even though my heart was banging.', 'दिल धड़क रहा था, फिर भी मैंने कहे।'),
          ],
        },
      },
      teacher: {
        end: true,
        text: L('After class you tell Ma\'am what happened, and that it is not the first time. Next day she asks every child to say “good morning” in their home language: Santhali, Bhojpuri, Bangla, Hindi. Sonu\'s sounds the most musical. Rohit asks him to teach it.',
          'कक्षा के बाद तुम मैडम को बताते हो कि क्या हुआ, और यह भी कि ऐसा पहली बार नहीं हुआ। अगले दिन वे हर बच्चे से अपनी घर की भाषा में “सुप्रभात” कहने को कहती हैं: संथाली, भोजपुरी, बांग्ला, हिंदी। सोनू की बोली सबसे सुरीली लगती है। रोहित उससे सिखाने को कहता है।'),
        lesson: L('Telling a teacher is not tattling. Tattling gets someone into trouble; telling helps someone out of it. Asking a grown-up for help is part of standing up.',
          'टीचर को बताना चुगली नहीं है। चुगली किसी को मुसीबत में डालती है; बताना किसी को मुसीबत से निकालता है। किसी बड़े से मदद माँगना भी साथ खड़े होने का हिस्सा है।'),
        reflection: {
          q: L('When should you tell a grown-up?', 'किसी बड़े को कब बताना चाहिए?'),
          options: [
            L('When it keeps happening.', 'जब बार-बार हो।'),
            L('When someone is being hurt.', 'जब किसी को दुख पहुँच रहा हो।'),
            L('When I cannot stop it alone.', 'जब मैं अकेले न रोक पाऊँ।'),
          ],
        },
      },
      include: {
        end: true,
        text: L('Next day Sonu shows four children how to fold a leaf and blow. Pheeee! Most of them only make a spitty sound. Sonu laughs, a real laugh this time. Even Rohit comes over. “How did you do that?” Sonu shows him too.',
          'अगले दिन सोनू चार बच्चों को पत्ता मोड़कर फूँकना सिखाता है। फ़ीईईई! ज़्यादातर के मुँह से बस फुस्स निकलती है। सोनू हँसता है, इस बार सच्ची हँसी। रोहित भी पास आता है। “यह तुमने कैसे किया?” सोनू उसे भी सिखाता है।'),
        lesson: L('Including someone is a quiet way of standing up for them. When others see what a person can do, it gets harder to laugh at what makes them different.',
          'किसी को साथ शामिल करना, उसके लिए खड़े होने का शांत तरीका है। जब दूसरे देखते हैं कि कोई क्या कर सकता है, तो उसकी अलग बातों पर हँसना मुश्किल हो जाता है।'),
        reflection: {
          q: L('How can you help a new child feel they belong?', 'किसी नए बच्चे को अपनापन कैसे महसूस कराएँ?'),
          options: [
            L('Sit with them.', 'उसके पास बैठकर।'),
            L('Ask what they are good at.', 'पूछकर कि उसे क्या अच्छा आता है।'),
            L('Bring them into the game.', 'उसे खेल में शामिल करके।'),
          ],
        },
      },
    },
  },
  {
    id: 'story.race', icon: '🏃', grade: 4, strand: 's',
    title: L('The race you trained for', 'जिस दौड़ की तैयारी की थी'),
    blurb: L('For a month you ran every morning. On sports day, Aman crosses the line one step ahead.', 'महीने भर तुम रोज़ सुबह दौड़े। खेल दिवस पर अमन एक कदम आगे लाइन पार कर जाता है।'),
    place: L('Sports day, the 100-metre race', 'खेल दिवस, 100 मीटर की दौड़'),
    start: 'start',
    nodes: {
      start: {
        text: L('For a month you ran around the field every morning while Nana timed you with his old watch. Today is sports day. You run your hardest, but Aman crosses the line one step ahead. You come second. Your throat closes and tears rush up.',
          'महीने भर तुम रोज़ सुबह मैदान के चक्कर लगाते रहे, और नाना अपनी पुरानी घड़ी से समय देखते रहे। आज खेल दिवस है। तुम पूरी ताकत से दौड़ते हो, पर अमन एक कदम आगे लाइन पार कर जाता है। तुम दूसरे आते हो। गला रुँध जाता है और आँसू उमड़ आते हैं।'),
        choices: [
          { label: L('Walk over to Aman and shake his hand.', 'अमन के पास जाकर उससे हाथ मिलाओ।'), next: 'shake' },
          { label: L('Shout that Aman started before the whistle.', 'चिल्लाकर कहो कि अमन सीटी से पहले दौड़ पड़ा था।'), next: 'unfair' },
          { label: L('Run behind the classroom and cry.', 'कक्षा के पीछे जाकर रो लो।'), next: 'behind' },
        ],
      },
      shake: {
        text: L('Your hand shakes a little, but you hold it out. “Well run, Aman.” He looks surprised, then grins. “You were so fast! I could hear you right behind me.”',
          'हाथ थोड़ा काँप रहा है, फिर भी तुम आगे बढ़ाते हो। “बहुत बढ़िया दौड़े, अमन।” वह हैरान होता है, फिर मुस्कुराता है। “तुम तो बहुत तेज़ थे! मुझे तुम्हारे कदम ठीक पीछे सुनाई दे रहे थे।”'),
        choices: [
          { label: L('Ask him how he trains.', 'उससे पूछो कि वह कैसे तैयारी करता है।'), next: 'learn' },
          { label: L('Smile, then go and sit with Nana.', 'मुस्कुराओ, फिर जाकर नाना के पास बैठो।'), next: 'nana' },
        ],
      },
      unfair: {
        text: L('“He started before the whistle!” you shout. But he did not, and deep inside you know it. Sir looks at you calmly. Some children stare. Aman\'s smile fades.',
          '“यह सीटी से पहले दौड़ पड़ा था!” तुम चिल्लाते हो। पर ऐसा नहीं हुआ था, और मन ही मन तुम यह जानते हो। सर शांति से तुम्हें देखते हैं। कुछ बच्चे घूरने लगते हैं। अमन की मुस्कान फीकी पड़ जाती है।'),
        choices: [
          { label: L('Take a breath and say, “Sorry. I was upset. Aman won fairly.”', 'साँस लो और कहो, “सॉरी। मैं परेशान था। अमन ईमानदारी से जीता।”'), next: 'takeback' },
          { label: L('Walk away and leave your certificate behind.', 'चले जाओ और अपना प्रमाणपत्र वहीं छोड़ दो।'), next: 'walkoff' },
        ],
      },
      behind: {
        text: L('Behind the classroom you cry hard. All that training, and only second. After a while you hear slow footsteps. It is Nana, with your water bottle. He sits on the step beside you and says nothing for a while.',
          'कक्षा के पीछे तुम ज़ोर-ज़ोर से रोते हो। इतनी तैयारी, और बस दूसरा नंबर। थोड़ी देर बाद धीमे कदमों की आहट आती है। नाना हैं, पानी की बोतल लिए। वे पास की सीढ़ी पर बैठ जाते हैं और कुछ देर कुछ नहीं कहते।'),
        choices: [
          { label: L('Tell Nana, “I trained so hard and I still lost.”', 'नाना से कहो, “मैंने इतनी मेहनत की, फिर भी हार गया।”'), next: 'effort' },
          { label: L('Wash your face and go back to cheer for the relay.', 'मुँह धोओ और रिले दौड़ में अपनी टीम का हौसला बढ़ाने लौट चलो।'), next: 'cheer' },
        ],
      },
      learn: {
        end: true,
        text: L('Aman tells you his secret: he practises his start again and again. “In the middle you are faster than me,” he says. “Your start is slow.” That evening you practise starts with Nana, fifty times.',
          'अमन तुम्हें अपना राज़ बताता है: वह शुरुआत का अभ्यास बार-बार करता है। “बीच में तुम मुझसे तेज़ हो,” वह कहता है। “बस तुम्हारी शुरुआत धीमी है।” उस शाम तुम नाना के साथ पचास बार शुरुआत का अभ्यास करते हो।'),
        lesson: L('Congratulating the winner is not giving up. It can turn a rival into a teacher. Every loss hides a clue for next time, if you are brave enough to ask.',
          'जीतने वाले को बधाई देना हार मानना नहीं है। इससे मुकाबले वाला भी शिक्षक बन सकता है। हर हार में अगली बार के लिए एक इशारा छिपा होता है, बस पूछने की हिम्मत चाहिए।'),
        reflection: {
          q: L('What did losing teach you?', 'हार ने तुम्हें क्या सिखाया?'),
          options: [
            L('Where I can get better.', 'मैं कहाँ और अच्छा कर सकता हूँ।'),
            L('That the winner worked hard too.', 'कि जीतने वाले ने भी मेहनत की थी।'),
            L('That I can be kind even when I am sad.', 'कि दुखी होकर भी मैं अच्छा बर्ताव कर सकता हूँ।'),
          ],
        },
      },
      nana: {
        end: true,
        text: L('Nana is waiting with your water bottle. “I saw you shake his hand,” he says, and his eyes are wet. “Second place, first-class boy.” Next morning at six, you are both back at the field.',
          'नाना पानी की बोतल लिए इंतज़ार कर रहे हैं। “मैंने तुम्हें हाथ मिलाते देखा,” वे कहते हैं, और उनकी आँखें नम हैं। “नंबर दूसरा, पर लड़का पहले दर्जे का।” अगली सुबह छह बजे तुम दोनों फिर मैदान पर हो।'),
        lesson: L('How you behave when you lose shows who you are more than any medal. A good sport makes their family proud, win or lose.',
          'हारने पर तुम्हारा बर्ताव किसी भी मेडल से ज़्यादा बताता है कि तुम कौन हो। अच्छा खिलाड़ी, जीते या हारे, अपनों को गर्व से भर देता है।'),
        reflection: {
          q: L('What do you think made Nana proud?', 'तुम्हें क्या लगता है, नाना को किस बात पर गर्व हुआ?'),
          options: [
            L('That I trained every day.', 'कि मैंने रोज़ अभ्यास किया।'),
            L('That I shook Aman\'s hand.', 'कि मैंने अमन से हाथ मिलाया।'),
            L('That I did not give up.', 'कि मैंने हार नहीं मानी।'),
          ],
        },
      },
      takeback: {
        end: true,
        text: L('The words feel heavy, but you say them. “Sorry. I was upset. Aman won fairly.” Sir nods. Aman says, “It is okay. I cried last year when I lost.” You both laugh a little, and you collect your certificate with your head held high.',
          'शब्द भारी लगते हैं, पर तुम कह देते हो। “सॉरी। मैं परेशान था। अमन ईमानदारी से जीता।” सर सिर हिलाते हैं। अमन कहता है, “कोई बात नहीं। पिछले साल हारने पर मैं भी रोया था।” तुम दोनों थोड़ा हँस देते हो, और तुम सिर ऊँचा करके अपना प्रमाणपत्र लेते हो।'),
        lesson: L('Angry words come out fast when we are hurt. Taking them back quickly, in front of everyone, is a brave and grown-up thing to do.',
          'चोट लगने पर गुस्से वाले शब्द जल्दी निकल आते हैं। सबके सामने उन्हें जल्दी वापस ले लेना बहादुरी और समझदारी का काम है।'),
        reflection: {
          q: L('What can you do when you feel angry after losing?', 'हारने के बाद गुस्सा आए तो तुम क्या कर सकते हो?'),
          options: [
            L('Count to five before I speak.', 'बोलने से पहले पाँच तक गिनूँ।'),
            L('Say “I am upset”, not “it was unfair”.', '“बेईमानी हुई” नहीं, “मैं परेशान हूँ” कहूँ।'),
            L('Say sorry if wrong words slip out.', 'गलत शब्द निकल जाएँ तो माफ़ी माँगूँ।'),
          ],
        },
      },
      walkoff: {
        end: true,
        text: L('You walk away, leaving your certificate on Sir\'s table. In the evening Nana brings it home in his pocket. “You earned this,” he says. “The running was all yours. Only the last minute was messy.” “Tomorrow I will say sorry to Aman,” you tell him.',
          'तुम चले जाते हो, और प्रमाणपत्र सर की मेज़ पर रह जाता है। शाम को नाना उसे अपनी जेब में रखकर घर ले आते हैं। “यह तुमने कमाया है,” वे कहते हैं। “दौड़ पूरी तुम्हारी थी। बस आख़िरी एक मिनट गड़बड़ हो गया।” “कल मैं अमन से सॉरी बोलूँगा,” तुम उनसे कहते हो।'),
        lesson: L('Losing can make us say things we do not mean. One messy minute does not cancel a month of hard work, and it can still be put right.',
          'हार हमसे ऐसी बातें कहलवा सकती है जो हम सच में नहीं मानते। एक गड़बड़ मिनट महीने भर की मेहनत नहीं मिटाता, और उसे सुधारा भी जा सकता है।'),
        reflection: {
          q: L('What would you do differently next time?', 'अगली बार तुम क्या अलग करोगे?'),
          options: [
            L('Take a breath before I speak.', 'बोलने से पहले एक साँस लूँगा।'),
            L('Stay and collect my certificate.', 'रुककर अपना प्रमाणपत्र लूँगा।'),
            L('Say well done to the winner.', 'जीतने वाले को शाबाशी दूँगा।'),
          ],
        },
      },
      effort: {
        end: true,
        text: L('Nana opens his little notebook. “Day one: 52 seconds around the field. Yesterday: 41.” He taps the page. “Today you did not lose to Aman. You beat the boy you were a month ago, by 11 seconds.” You laugh through your tears. “Next year,” you say.',
          'नाना अपनी छोटी डायरी खोलते हैं। “पहला दिन: मैदान का एक चक्कर 52 सेकंड में। कल: 41 सेकंड।” वे पन्ने पर उँगली रखते हैं। “आज तुम अमन से नहीं हारे। तुमने एक महीने पहले वाले खुद को 11 सेकंड से हरा दिया।” आँसुओं के बीच तुम हँस पड़ते हो। “अगले साल,” तुम कहते हो।'),
        lesson: L('Crying after trying hard is okay; it shows how much you cared. Winning is one result, but getting stronger stays with you. And next year is a brand-new race.',
          'मेहनत के बाद रोना ठीक है; इससे पता चलता है कि तुम्हें कितनी परवाह थी। जीत एक नतीजा है, पर मज़बूत बनना हमेशा तुम्हारे साथ रहता है। और अगले साल एक बिल्कुल नई दौड़ होगी।'),
        reflection: {
          q: L('What can you measure besides who came first?', 'कौन पहले आया, इसके अलावा तुम और क्या नाप सकते हो?'),
          options: [
            L('How much faster I got.', 'मैं कितना तेज़ हुआ।'),
            L('How many mornings I did not give up.', 'कितनी सुबह मैंने हार नहीं मानी।'),
            L('How I behaved after the race.', 'दौड़ के बाद मेरा बर्ताव कैसा था।'),
          ],
        },
      },
      cheer: {
        end: true,
        text: L('You wash your face at the tap and go back. The relay is starting, and your house team is behind. You cheer louder than anyone. When your team wins, your friends lift you up as if you had run it yourself.',
          'तुम नल पर मुँह धोकर वापस जाते हो। रिले दौड़ शुरू हो रही है, और तुम्हारी हाउस टीम पीछे है। तुम सबसे ज़ोर से हौसला बढ़ाते हो। टीम जीतती है, तो दोस्त तुम्हें ऐसे उठा लेते हैं जैसे दौड़ तुमने ही दौड़ी हो।'),
        lesson: L('Sadness after losing is real, and it is okay to let it out. Coming back to cheer for others shows a strong heart. A good sport still shows up.',
          'हार के बाद का दुख सच्चा है, और उसे बाहर निकालना ठीक है। फिर लौटकर दूसरों का हौसला बढ़ाना मज़बूत दिल दिखाता है। अच्छा खिलाड़ी फिर भी मैदान पर लौटता है।'),
        reflection: {
          q: L('What helps you come back after feeling sad?', 'दुखी होने के बाद लौटने में तुम्हें क्या मदद करता है?'),
          options: [
            L('Letting the tears out first.', 'पहले आँसू बह जाने देना।'),
            L('Being with my team.', 'अपनी टीम के साथ होना।'),
            L('Remembering there is a next time.', 'याद रखना कि अगला मौका आएगा।'),
          ],
        },
      },
    },
  },
];

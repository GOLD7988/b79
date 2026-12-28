# Narration of episode 3. Writes SCRIPT.md. Each line: (voice direction for the TTS, mood in Arabic, English text, Arabic meaning, picture, sources)
S = {"M": "التقرير الفيدرالي MSHA 1981 (عن ملخص formalinvestigation.com)", "D": "Damn Interesting", "U": "UPI 1980", "U3": "UPI 1983", "W": "Wikipedia", "J": "Mother Jones نقلاً عن AP", "Y": "Shreveport Times عن Yahoo/AOL", "P": "64 Parishes", "K": "KLFY (كلام الشاهد Michael Richard)", "T": "neworleansmom / Democratic Underground"}
WHO = {"visitor": ("الزائرة", "Sarah", "EXAVITQu4vr4xnSDxMaL"), "oldminer": ("العامل الكبير", "Bill", "pqHfZKP75CvOlQylNhV4"), "driller": ("الحفّار", "Callum", "N2lVS1w4EtoT3dr4eOWO"), "hand": ("عامل شاب", "Liam", "TX3LPaxmHKxFdv7VOQHJ"), "foreman": ("المشرف", "Adam", "pNInz6obpgDQGcFmaJgB"), "youngminer": ("عامل المنجم الشاب", "Chris", "iP95p4xoKVk53GoZ742B"), "cageman": ("مشغل القفص", "Harry", "SOYHLrjzK2X1ezoPC6cr"), "fisherman": ("الصياد", "Roger", "CwhRBWXzGAHq8TQ4Fs17"), "captain": ("قبطان القاطرة", "Brian", "nPczCjzI2devNBz1zQrb"), "deckhand": ("بحّار", "Will", "bIHbv24MWmeRgasZH58o"), "inv1": ("محقق", "Eric", "cjVigY5qzO86Huf0OWal"), "inv2": ("محقق ثاني", "Adam", "pNInz6obpgDQGcFmaJgB")}
class D:
    """a break in the narration: people in the scene talk"""
    def __init__(s, pic, *lines): s.pic, s.lines = pic, lines
def flat():
    """everything spoken, in order: (id, who or None, tag, english)"""
    n = d = 0; o = []
    for _, L in C:
        for l in L:
            if isinstance(l, D):
                d += 1
                for i, (w, tag, en, ar) in enumerate(l.lines): o.append((f"d{d}{'abcdef'[i]}", w, tag, en))
            else: n += 1; o.append((f"n{n:02d}", None, l[0], l[2]))
    return o
C = [
("البداية", [
 ("[quiet, tense]", "هادي ومشدود", "November twentieth, 1980. Louisiana. On a lake less than eleven feet deep, two men are watching a drilling rig fall over.", "20 نوفمبر 1980، لويزيانا. على بحيرة عمقها أقل من 11 قدم، رجالين يشوفون برج حفر وهو يطيح.", "فجر. بحيرة ساكنة مثل المراية. البرج يميل ببطء، ورجالين واقفين بظهورهم لنا.", "M"),
 ("[slowly, in disbelief]", "مو مصدق", "The tower goes down. Then the platform beneath it goes down. All of it. Into water that should barely have covered its legs.", "ينزل البرج، ثم تنزل المنصة اللي تحته. كلها. في موية المفروض بالكاد تغطي أرجلها.", "المنصة تغوص كاملة. النور الأحمر فوق البرج يغطس وينطفي. الموية ترجع ساكنة.", "M"),
 ("[low, ominous]", "منخفض ومنذر", "And the lake is not finished. Before the day is over, it will swallow itself.", "والبحيرة ما خلصت. قبل ما ينتهي اليوم، بتبلع نفسها.", "حلقة وحدة تكبر على سطح الموية. ظلام. العنوان.", "D W"),
]),
("النزول (اللقطة المميزة)", [
 ("[calm, inviting]", "هادي، ياخذك معه", "To understand what happened here, you have to go down.", "عشان تفهم وش صار هنا، لازم تنزل.", "بداية لقطة وحدة بدون أي قطع: من فوق البحيرة، الكاميرا تنزل للموية.", ""),
 ("[gentle, painting a picture]", "ناعم، يرسم المكان", "At the surface, nothing looks strange. About a thousand acres of still water. An island, with old oak trees, and a garden. And near the shore, a house, with a tall brick chimney.", "فوق ما فيه شي غريب. حوالي ألف فدان من الموية الساكنة، وجزيرة فيها أشجار بلوط قديمة وحديقة، وقريب من الشط بيت له مدخنة طوب طويلة.", "نفس اللقطة: نمر على البيت والمدخنة (بنرجع لها في النهاية)، ثم تدخل الكاميرا الموية.", "W T"),
 ("[measured, descending]", "بطيء، ينزل مع الكاميرا", "Under the water, mud. Under the mud, sand and clay. And under the clay, something enormous. A mountain of salt, rising from miles below.", "تحت الموية طين، وتحته رمل وصلصال، وتحتهم شي ضخم: جبل ملح طالع من عمق أميال.", "نفس اللقطة: ننزل بجنب عمود الحفر، الطبقات تمر، ثم الملح الأبيض يملا الشاشة.", "P W"),
 ("[with quiet awe]", "رهبة هادية", "For sixty years, men had been hollowing it out. Thirteen hundred feet beneath the lake, there were great white rooms, held up by nothing but pillars of salt.", "ستين سنة والرجال يحفرون فيه. على عمق 1300 قدم تحت البحيرة، غرف بيضاء ضخمة ما يشيلها إلا أعمدة ملح.", "نفس اللقطة: نخترق السقف وندخل القاعة البيضاء. لمبات ممتدة للبعيد.", "M W D"),
 ("[steady, human]", "إنساني وثابت", "And that morning, a little before seven, fifty-one people rode down into them. Forty-eight miners, and three visitors from a university. It was dry. It was quiet. It was an ordinary Thursday.", "وذاك الصباح، قبل السابعة بشوي، نزل لها 51 شخص: 48 عامل و3 زوار من جامعة. جاف، هادي، خميس عادي.", "نهاية اللقطة: العمال يمشون لشغلهم. الكاميرا توقف على وجه واحد منهم.", "M"),
 D('داخل القاعة البيضاء. الزائرة ترفع راسها للسقف، والعامل الكبير يناظر فوق معها. أول حوار، وتحته سطر صغير: Dialogue dramatized', ('visitor', '[curious] [softly]', "What's right above us?", 'وش اللي فوقنا بالضبط؟'), ('oldminer', '[calm]', 'Thirteen hundred feet of salt and clay.', 'ألف وثلاثمية قدم من الملح والطين.'), ('visitor', '[quietly]', 'And above that?', 'وفوقه؟'), ('oldminer', '[quietly] [slowly]', 'The lake.', 'البحيرة.')),
]),
("الحفر يعلق", [
 ("[matter-of-fact, uneasy]", "عادي بس فيه قلق", "Above their heads, on the lake, Texaco was drilling for oil. And something was already wrong.", "فوق روسهم، على البحيرة، تكساكو تحفر تدور نفط. وكان فيه شي غلط من قبل.", "نطلع للسطح. البرج منور في الظلام قبل الفجر.", "M U"),
 ("[tightening]", "التوتر يزيد", "At four forty in the morning, the drill had stopped. The pipe was stuck, more than twelve hundred feet down. The crew pumped heavy mud into the hole, and waited for it to come free.", "الساعة 4:40 الفجر وقف الحفر. الأنبوب علق على عمق أكثر من 1200 قدم. ضخوا طين ثقيل في الحفرة وانتظروا يفك.", "الأنبوب يرتج ويوقف. الطاقم حول أرضية الحفر، وجوه متعرقة تحت اللمبات.", "M"),
 D('أرضية الحفر قبل الفجر. الحفّار على الذراع، والشاب ماسك الأنبوب بيدينه.', ('driller', '[tense]', 'Anything?', 'فيه شي؟'), ('hand', '[strained]', "Nothing. She won't turn.", 'ولا شي. ما يلف.'), ('driller', '[low, firm]', 'Give her more.', 'زيدوه.')),
 ("[slowly, disturbed]", "منزعج، بطيء", "It did not. Instead, the gauge began to climb. The pipe weighed seventy-eight thousand pounds. The needle went past that, and kept going. As if something, down there, was pulling back.", "ما فك. وبدل كذا بدا العداد يطلع. وزن الأنبوب 78 ألف رطل، والإبرة عدته وكملت. كأن شي تحت يسحب.", "عداد من قريب جداً، الإبرة تعدي العلامة الحمراء. عيون الحفّار تتوسع.", "M"),
 ("[hushed]", "همس", "Then came the sounds. Popping, from somewhere below. And the rig began to lean.", "ثم جت الأصوات. طقطقة من مكان تحت. وبدا البرج يميل.", "كوب قهوة ينزلق على الطاولة لحاله. صمت، ثم طقة.", "M"),
 D('وجوه الاثنين من قريب، والمنصة مايلة وراهم. طقة من تحت توقف كلامهم.', ('hand', '[whispers] [nervous]', 'You hear that?', 'تسمع؟'), ('driller', '[low, uneasy]', "That's not the rig.", 'هذا مو البرج.'), ('hand', '[scared]', 'Then what is it?', 'أجل وش هو؟')),
 ("[firm, urgent]", "حازم ومستعجل", "They tried to have it leveled. The lean grew worse. So the foreman gave the order.", "حاولوا يعدلونه، والميلان زاد. فعطى المشرف الأمر.", "المنصة تميل أكثر. المشرف يلتفت لطاقمه.", "M"),
 D('المشرف يصرخ بوجهه للكاميرا، والرجال يركضون وراه على الأرضية المايلة.', ('foreman', '[shouting]', 'Everybody off! Leave it! Leave it, go!', 'الكل ينزل! خلوه! خلوه وامشوا!')),
 ("[urgent, then calmer]", "مستعجل ثم يهدا", "They cut the barges loose, and a tugboat dragged them clear.", "قطعوا حبال المراكب، وسحبتها القاطرة بعيد.", "فاس يقطع حبل. القاطرة تسحب والبرج مايل وراها.", "M"),
 ("[flat, stunned]", "مصدوم وبارد", "At seven twenty-five, the derrick went over. The men who saw it knew exactly how deep that water was. And they watched the whole platform disappear.", "الساعة 7:25 طاح البرج. اللي شافوه يعرفون عمق الموية بالضبط. وشافوا المنصة كاملة تختفي.", "نرجع لمشهد البداية من جهة الرجالين: وجوههم هالمرة.", "M"),
 ("[low, chilling]", "يخوف، منخفض", "Thirteen hundred feet below them, the shift had just begun.", "وتحتهم بـ1300 قدم، الدوام توه بادي.", "الكاميرا تنزل بسرعة من الفقاعات للمنجم. لمبة ترمش مرة وحدة.", "M"),
]),
("تحت الأرض", [
 ("[quiet, close]", "قريب وهادي", "Ten past eight. An electrician named Junius Gaddison was checking supplies on the thirteen-hundred-foot level, when he heard it. A banging, far down the tunnel.", "الساعة 8:10. الكهربائي جونيوس غاديسون يفحص المواد على مستوى 1300 قدم، ويسمع ضرب بعيد في النفق.", "نفق طويل، رجال لحاله بين لمبتين. صدى معدن.", "M"),
 ("[disbelief turning to fear]", "من الاستغراب للخوف", "Fuel drums were coming toward him, knocking against each other. They were moving, because the floor was moving. A river of brown water, in a place that must never be wet.", "براميل وقود جاية لمه وتضرب في بعض. تتحرك لأن الأرض تتحرك: نهر موية بنية، في مكان ممنوع يتبلل.", "البراميل تطلع من الظلام طافية. الموية توصل جزمته. وجهه.", "M D"),
 ("[grave]", "ثقيل", "Because salt does not hold water back. It dissolves.", "لأن الملح ما يوقف الموية. الملح يذوب.", "قاعدة عمود ملح ضخم تذوب ببطء من تحت.", "M D"),
 ("[clipped, tense]", "جمل قصيرة، توتر", "He and eight others waited at the station for the cage to come down. The water was already around their ankles.", "هو وثمانية غيره انتظروا القفص ينزل لهم في المحطة، والموية واصلة لكعوبهم من قبل.", "رجال متزاحمين قدام باب القفص، والموية تطلع حول جزمهم. كلهم يناظرون فوق.", "M D"),
 D('عند باب القفص. الشاب يناظر الموية، والعامل الكبير يناظر السقف. نفس سؤال الزائرة، والجواب هالمرة مخيف.', ('youngminer', '[scared]', "Where's it coming from?", 'من وين جاية؟'), ('oldminer', '[grave]', 'Up.', 'من فوق.'), ('youngminer', '[nervous]', "What's up there?", 'وش اللي فوق؟'), ('oldminer', '[quietly] [slowly]', "You know what's up there.", 'أنت تدري وش اللي فوق.')),
 ("[controlled, rhythmic]", "إيقاع مضبوط، وقفات", "In that mine, the alarm was light. The lights went out. And came back. Out. And back. Out. And back. Three times. It meant only one thing. Leave.", "في ذاك المنجم الإنذار كان النور. انطفت الأنوار ورجعت. انطفت ورجعت. انطفت ورجعت. ثلاث مرات، ومعناها شي واحد: اطلعوا.", "لقطة مميزة: الشاشة تظلم كاملة 3 مرات مع الكلام. كل مرة ترجع والموية أعلى.", "D"),
 ("[urgent, pushing forward]", "مستعجل", "The deepest crew was at fifteen hundred feet. They headed for the elevator. But the water had reached that station first. So they kept climbing, to the thousand-foot level, and waited their turn.", "أعمق طاقم كان على 1500 قدم. راحوا للمصعد، بس الموية سبقتهم للمحطة. فكملوا طلوع لمستوى 1000 قدم وانتظروا دورهم.", "رجال يطلعون منحدر ملح بسياراتهم. طابور قدام قفص حديد صغير.", "M D"),
 D('القفص الصغير وقدامه الطابور. الشاب يعد الرجال بعيونه.', ('youngminer', '[breathless]', 'How many can it take?', 'كم يشيل؟'), ('cageman', '[firm]', 'Not all of you.', 'مو كلكم.'), ('youngminer', '[nervous]', 'And the rest?', 'والباقي؟'), ('cageman', '[low]', 'You take the next trip.', 'الرحلة الجاية.'), ('youngminer', '[quietly] [scared]', 'Will there be one?', 'بيكون فيه رحلة جاية؟')),
 ("[admiring, restrained]", "إعجاب مكتوم", "And four men had not seen the signal. They were working beyond the lights. So the maintenance foreman, Randy La Salle, took a truck, and drove into the flooding mine to find them.", "وأربعة ما شافوا الإشارة، كانوا يشتغلون بعيد عن الأنوار. فأخذ مشرف الصيانة راندي لاسال سيارة ودخل المنجم الغرقان يدورهم.", "سيارة وحدة تمشي عكس الناس. أنوارها تنعكس على الموية. أربع ظلال بعيدة.", "M D"),
 ("[holding breath, then relief]", "كاتم نفسه ثم يرتاح", "Between eight forty and nine o'clock, the cage went up four times. Fifty-one people had gone down that morning. And fifty-one came out.", "بين 8:40 و9:00 طلع القفص أربع مرات. نزل ذاك الصباح 51 شخص، وطلع 51.", "القفص يطلع للنور. وجوه عليها ملح وطين تشوف السما.", "M"),
]),
("البحيرة تنسحب", [
 ("[dark, building]", "مظلم ويتصاعد", "But the hole was growing. Every minute the lake poured through the salt, the salt gave way, and more of the lake could follow.", "لكن الحفرة تكبر. كل دقيقة تنصب البحيرة على الملح، يذوب الملح، ويقدر ينزل منها أكثر.", "المقطع من الجنب: الحفرة تتوسع من شعرة إلى بلعوم.", "M D"),
 ("[tense]", "متوتر", "Two fishermen were still out there. Leonce Viator, and his nephew. They reached the shore, tied the boat to a tree, and ran. When they looked back, the tree was going into the water.", "كان فيه صيادين على البحيرة، ليونس فياتور وولد أخوه. وصلوا للشط، ربطوا القارب بشجرة وركضوا. لما التفتوا، الشجرة نفسها كانت رايحة للموية.", "قارب صغير يجدف عكس التيار. الحبل ينشد على الشجرة. الجذور تنقلع.", "U"),
 ("[quietly]", "هادي", "Later, Viator told a reporter what went through his mind.", "بعدين قال فياتور لصحفي وش جا في باله.", "وجهه من قريب، والضباب والهدير وراه.", "U"),
 D('وجه الصياد من قريب، والضباب والهدير وراه. مكتوب: Leonce Viator, to UPI, 1980. Voiced by an actor. (كلامه الموثق حرفياً)', ('fisherman', '[shaken] [slowly]', 'I thought it was the world coming to an end.', 'حسبتها نهاية العالم.')),
 ("[relentless, heavy]", "ثقيل وما يوقف", "The lake turned, in a circle a quarter of a mile wide. It took eleven barges. It took a second drilling platform. It took trucks, and trees, and sixty-five acres of the island itself.", "البحيرة لفت، في دايرة عرضها ربع ميل. أخذت 11 مركب، ومنصة حفر ثانية، وشاحنات وأشجار، و65 فدان من الجزيرة نفسها.", "لقطة مميزة: العين السوداء من فوق. كل كلمة ينزل معها شي.", "M D"),
 ("[hollow]", "فاضي، بارد", "And in about three hours, Lake Peigneur was gone.", "وخلال ثلاث ساعات تقريباً، اختفت بحيرة بينيور.", "صمت كامل. قاع طين فاضي لآخر الأفق، وسمك وقوارب مرمية.", "M W"),
 ("[quiet, unreal]", "هادي، كأنه حلم", "Where the water had been, there was only mud. Some men were left stranded out there, standing on the bottom of a lake that no longer existed.", "مكان الموية صار طين. وفيه رجال علقوا هناك، واقفين على قاع بحيرة ما عادت موجودة.", "رجال صغار وسط طين ما له نهاية، وضباب، وقاطرة مايلة على جنبها.", "K"),
 ("[ominous]", "منذر", "Below the ground, the air had nowhere to go. It came roaring up the mine shafts. And in the early afternoon, the mine threw its water back into the sky.", "تحت الأرض، الهوا ما لقى مكان. انطلق من فتحات المنجم. وبعد الظهر بشوي، رمى المنجم مويته للسما.", "برج المنجم. عمود طين وموية ينفجر منه لفوق.", "M"),
]),
("القناة تمشي بالعكس", [
 ("[wondering]", "متعجب", "There was a canal, that carried the lake's water out, toward the Gulf of Mexico. That day, it slowed. It stopped. And then, it turned around.", "كان فيه قناة تاخذ موية البحيرة لبرا، باتجاه خليج المكسيك. ذاك اليوم بطّت، وقفت، ثم لفت ومشت بالعكس.", "لقطة مميزة: ورقة شجر طافية تمشي، توقف، ثم ترجع من وين جت.", "W M"),
 D('غرفة قيادة قاطرة في القناة. الضفة تمشي في الاتجاه الغلط.', ('captain', '[firm]', 'Give me full ahead.', 'عطني أقصى سرعة قدام.'), ('deckhand', '[nervous]', 'That is full ahead.', 'هذي أقصى سرعة قدام.'), ('captain', '[low, uneasy]', 'Then why are we going backwards?', 'أجل ليه نمشي ورا؟')),
 ("[awed]", "رهبة", "The sea came inland. It fell into the empty lake as a waterfall, about a hundred and fifty feet high, and it kept falling, for two days.", "البحر دخل اليابسة، وانصب في البحيرة الفاضية كشلال ارتفاعه حوالي 150 قدم، وظل ينصب يومين.", "الشلال من تحت، وإنسان صغير جداً على الحافة. الليل والنهار يتبدلون.", "W D M"),
 ("[quiet, eerie]", "هادي وغريب", "And when the lake was full again, the barges came back. One after another, they rose out of the deep. Nine of the eleven. The other two were never found.", "ولما امتلت البحيرة، رجعت المراكب. واحد ورا الثاني طلعوا من العمق. تسعة من 11. والاثنين الباقين ما لقوهم أبداً.", "سطح أسود ساكن. مركب ينفجر من تحت لفوق. ثم صمت، وننتظر الباقي.", "M J"),
]),
("مين السبب؟", [
 ("[direct]", "مباشر", "Most people will tell you what caused this. The drill hit the mine. But the investigators could not say that.", "أغلب الناس بيقولون لك السبب: الحفار ضرب المنجم. لكن المحققين ما قدروا يقولونها.", "غرفة مظلمة، ملف على طاولة، خريطة منجم وعليها دبوس.", "M"),
 D('غرفة التحقيق. محققين اثنين فوق خريطة، ولمبة وحدة. كل جواب نشوف مكانه تحت الموية.', ('inv1', '[calm]', 'Where are the drilling records?', 'وين سجلات الحفر؟'), ('inv2', '[flat]', 'In the crater.', 'في الحفرة.'), ('inv1', '[calm]', 'The rig?', 'والبرج؟'), ('inv2', '[flat]', 'In the crater.', 'في الحفرة.'), ('inv1', '[quietly]', 'And the mine?', 'والمنجم؟'), ('inv2', '[quietly] [slowly]', 'Under the lake.', 'تحت البحيرة.')),
 ("[dry, bleak]", "جاف وكئيب", "There was almost nothing left to examine.", "تقريباً ما بقى شي ينفحص.", "أوراق تذوب في موية بنية. القاعة البيضاء غرقانة في الظلام.", "M"),
 ("[precise, unsettling]", "دقيق ومقلق", "Their report gives three possibilities. The drill. The mine itself, where, ten months earlier, a zone of slow movement had been marked, right above the place the water first appeared. Or both.", "تقريرهم يعطي ثلاث احتمالات: الحفار. أو المنجم نفسه، اللي قبلها بعشرة شهور انرسمت فيه منطقة تتحرك ببطء، فوق المكان اللي طلعت منه الموية. أو الاثنين.", "الخريطة: دائرة حمراء من يناير، وفوقها بالضبط نقطة الموية.", "M"),
 ("[laying out evidence]", "يعرض الأدلة", "There was evidence against the drill. When the well was plotted on the mine's own map, the owners said, the point fell just inside a room that had already been dug out.", "كان فيه دليل ضد الحفار. لما انرسم مكان البير على خريطة المنجم، قال أصحابه إن النقطة طاحت داخل غرفة محفورة بالضبط.", "إصبع ينزل على الخريطة. النقطة داخل المربع الأبيض، على الحافة.", "M"),
 ("[turning, doubtful]", "يقلب الفكرة", "But the report goes further. It says the drill would not even have needed to touch the mine. Being close to it could have been enough. And then, its conclusion. It was not possible to determine the exact cause.", "لكن التقرير يروح أبعد: الحفار ما يحتاج حتى يلمس المنجم، قربه منه ممكن يكفي. وبعدها الخلاصة: ما أمكن تحديد السبب بالضبط.", "صفحة التقرير، الكاميرا تمشي على سطر الخلاصة وتوقف. ختم سنة 1981.", "M"),
 ("[restrained]", "مكبوت", "Texaco said its well was exactly where it was supposed to be. The mine's owners said it came through their roof. In 1983, they settled, for thirty-two million dollars. That is an agreement. It is not an answer.", "تكساكو قالت إن بيرها في مكانه الصحيح بالضبط. وأصحاب المنجم قالوا إنه خرق سقفهم. سنة 1983 اتفقوا على 32 مليون دولار. هذا اتفاق، مو جواب.", "طرفين متقابلين على طاولة طويلة، وبينهم نموذج البحيرة. مصافحة بدون ابتسام.", "U U3"),
 ("[quiet revelation]", "كأنه يكشف سر", "Even the whirlpool is uncertain. People on the shore saw the water swirling. But the investigators studied the footage, and wrote that it never formed a vortex at all.", "حتى الدوامة مو مؤكدة. الناس على الشط شافوا الموية تلف. لكن المحققين درسوا التصوير وكتبوا إنها ما صارت دوامة حقيقية أبداً.", "لقطة العين نفسها توقف وتتحول لصورة على شاشة عرض قديمة. يد توقف الشريط.", "M U"),
]),
("النهاية المفتوحة", [
 ("[calm, reflective]", "هادي ومتأمل", "Today, the lake is quiet again. But it is not the same lake. The water is no longer fresh. In one place, it is two hundred feet deep.", "اليوم البحيرة هادية مرة ثانية، بس مو نفس البحيرة. مويتها ما عادت حلوة، وفي مكان منها العمق 200 قدم.", "نفس لقطة البداية بالضبط، بدون البرج.", "Y W"),
 ("[soft, haunted]", "ناعم ومسكون", "And near the shore, a brick chimney still stands in the water. The house around it is gone.", "وقريب من الشط، مدخنة طوب للحين واقفة في الموية. والبيت اللي حولها راح.", "لقطة مميزة: المدخنة لحالها وسط الموية وقت الغروب.", "T P"),
 ("[slow, questioning]", "بطيء، سؤال", "So. Did the drill open the mine? Or had the mine already begun to fall, and taken hold of the drill?", "طيب، الحفار هو اللي فتح المنجم؟ أو المنجم كان بادي يطيح، ومسك الحفار؟", "الكاميرا تغطس تحت المدخنة وتنزل في الأسود.", "M"),
 ("[heavy, letting it land]", "ثقيل، يخلي الفكرة توصل", "If it was the drill, it was a mistake. One hole, in the wrong place. But if it was the mine, then it may have been coming all along. On that Thursday, or on any other.", "لو كان الحفار، فهي غلطة: حفرة وحدة في المكان الغلط. لكن لو كان المنجم، فيمكن إنها كانت جاية من زمان. في ذاك الخميس، أو في أي يوم ثاني.", "العمال الـ51 واقفين في القاعة البيضاء مثل أول الفيديو، والأنوار تنطفي وراهم وحدة وحدة.", ""),
 ("[barely above a whisper]", "شبه همس، نهاية", "Whatever could have told us, is still down there.", "أي شي كان يقدر يجاوبنا، للحين تحت.", "تحت في الظلام: نور أحمر، نفس نور البرج، يرمش مرة وحدة. قطع.", "M"),
]),
]
if __name__ == "__main__":
    F = flat(); K = sum(len(x[3]) for x in F); W = sum(len(x[3].split()) for x in F); N = sum(1 for x in F if not x[1]); ND = sum(isinstance(l, D) for _, L in C for l in L)
    o = [f"# سكربت الفيديو 3: البحيرة اللي انبلعت\n\n**الحالة:** معتمد، ومضاف له {ND} حوارات. {N} سطر للمعلق و{len(F)-N} جملة للشخصيات، {W} كلمة. صوت المعلق: Declan Sage. الملف يتولد من `script.py`.\n\n**القاعدة:** جدي وغامض، بدون ضحك. حوارات الشخصيات اللي بدون أسماء تمثيل، ومكتوب على الشاشة Dialogue dramatized. الشخص الحقيقي ما ينقال على لسانه إلا كلامه الموثق (الصياد).\n"]
    k = d = 0
    for name, L in C:
        o.append(f"\n## {name}\n")
        for l in L:
            if isinstance(l, D):
                d += 1; o.append(f"### 🎭 حوار {d}\n"); o += [f"- **{WHO[w][0]}:** {en}  \n  {ar}" for w, tag, en, ar in l.lines]; o.append(f"\n**الشاشة:** {l.pic}\n"); continue
            tag, mood, en, ar, pic, src = l; k += 1
            o.append(f"**{k}.** {en}\n\n> {ar}\n\n**الإحساس:** {mood}  \n**الشاشة:** {pic}\n")
    o.append("\n## المصادر\n\nما قدرت أفتح نسخة التقرير الأصلية (موقعها معطل، والنسخة الثانية تمنع القراءة الآلية). الأرقام من ملخصات تنقل عنه، ومن أخبار 1980 و1983.\n\n| السطر | المصدر |\n|---|---|")
    k = 0
    for _, L in C:
        for l in L:
            if isinstance(l, D): continue
            k += 1
            if l[5]: o.append(f"| {k} | {'، '.join(S[x] for x in l[5].split())} |")
    v = next(int(x[0][1:]) for x in F if "vortex" in x[3])
    o.append("""
### الروابط

- [ملخص التقرير الفيدرالي](https://formalinvestigation.com/cases/lake-peigneur/)، و[سجل التقرير الأصلي](https://catalog.hathitrust.org/Record/102338077)
- UPI: [21 نوفمبر 1980](https://www.upi.com/Archives/1980/11/21/Drilling-rig-breaks-into-salt-mine-cavity-draining-lake/6665343630800/)، [رد تكساكو](https://www.upi.com/Archives/1980/11/22/Texaco-says-its-oil-rig-was-in-right-place/2760343717200/)، [التسوية 1983](https://www.upi.com/Archives/1983/07/07/Settlement-reached-in-Jeff-Island-accident/4485426398400/)
- [Damn Interesting](https://www.damninteresting.com/lake-peigneur-the-swirling-vortex-of-doom/)، [64 Parishes](https://64parishes.org/entry/lake-peigneur-drilling-accident)، [Wikipedia](https://en.wikipedia.org/wiki/Lake_Peigneur)، [Mother Jones](https://www.motherjones.com/environment/2013/08/sinkhole-swallowed-11-barges/)، [KLFY](https://www.klfy.com/local/iberia-parish/40th-anniversary-of-salt-mine-breach-creating-louisiana-deepest-lake/)، [Yahoo](https://www.yahoo.com/news/science/articles/1980-drilling-accident-transformed-louisianas-003316923.html)، [المدخنة](https://neworleansmom.com/perspectives-in-parenting/take-a-day-trip-to-mysterious-jefferson-island/)

### نقاط اختلفت فيها المصادر، ووش اخترت

- **عدد الناس تحت:** 51 حسب التفصيل في التقرير (48 + 3). مصادر ثانية تقول 50 أو 52 أو 55.
- **عمق البحيرة:** «أقل من 11 قدم» من التقرير. UPI قال 3 أقدام، وغيرهم 10.
- **ارتفاع الشلال:** بين 150 و164 قدم، فقلت «حوالي 150».
- **الدوامة:** الشهود وصفوا موية تلف، والتقرير يقول ما صارت دوامة كاملة. حطيناها في القصة كجزء من الغموض (السطر @V).
- **المساحة:** 65 فدان في التقرير، و70 في مصدر ثاني.
- **القاطرة:** مصدر يقول انبلعت، والتقرير يقول سحبت المراكب بعيد. ما ذكرنا إنها انبلعت.
- **برج الحفر:** طاح الساعة 7:25 قبل ما تفضى البحيرة. فلقطة الدوامة لازم يكون فيها المنصة الثانية، مو البرج الأول.
""")
    open("SCRIPT.md", "w").write("\n".join(o).replace("@V", str(v))); print(N, "narration", len(F) - N, "dialogue", W, "words", K, "chars; dialogue chars", sum(len(x[3]) + len(x[2]) + 1 for x in F if x[1]))

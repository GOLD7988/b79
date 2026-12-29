# Narration of episode 4. Writes SCRIPT.md. Each line: (voice direction for the TTS, mood in Arabic, English text, Arabic meaning, picture, sources)
S = {"F": "صفحة الـFBI الرسمية", "I": "مقابلات الـFBI الأصلية مع المضيفة والطيارين، ملف Vault جزء 64", "K": "محضر الـFBI عن أرقام الفلوس، ملف Vault جزء 67", "H": "HistoryLink 23059 (لقية الفلوس)", "H1": "HistoryLink 1997 (الخطف)", "P": "دراسة Kaye و Meltzer 2020، مجلة Scientific Reports", "W": "Wikipedia (وينقل عن ملفات الـFBI والصحف)"}
WHO = {"cooper": "كوبر", "tina": "المضيفة تينا", "pilot": "طيار"}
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
                for i, (w, tag, en, ar, src) in enumerate(l.lines): o.append((f"d{d}{'abcdef'[i]}", w, tag, en))
            else: n += 1; o.append((f"n{n:02d}", None, l[0], l[2]))
    return o
C = [
("القفزة", [
 ("[close, tense]", "قريب ومشدود", "He jumped at night. In the rain. From the back of a passenger jet, with two hundred thousand dollars tied to his body.", "قفز في الليل، وتحت المطر، من ورا طيارة ركاب، ومربوط بجسمه 200 ألف دولار.", "اللقطة الأيقونية الأولى «العدسة»، من هنا لين الرمل بدون أي قطع. أول ثانية: رجال ببدلة على آخر درجة تحت ذيل الطيارة، والبرق تحته. الثانية الثالثة: يقفز ويطيح على الكاميرا.", "F I"),
 ("[low, certain]", "منخفض وواثق", "Nobody saw him go. And nobody has ever found him.", "ما شافه أحد وهو يقفز. وما لقاه أحد للحين.", "وجهه يملى الشاشة، والطيارة تصغر في انعكاس نظارته السودا. الكاميرا تدخل جوا العدسة لين ما يبقى إلا نور الباب، ثم سواد.", "F W"),
 ("[quieter, curious]", "أهدى وفيه فضول", "But eight years later, on a quiet river beach, a boy will push his arm through the sand, and touch some of that money.", "لكن بعد 8 سنين، على شط نهر هادي، ولد بيمرر يده في الرمل ويلمس جزء من هالفلوس.", "نفس السواد يصير حفرة رمل رطبة، ونور الباب يصير طرف ورقة عشرين في نفس المكان من الشاشة. يد الولد تمسح الرمل حولها.", "H F"),
 ("[measured, ominous]", "بطيء ومنذر", "It should have solved the case. Instead, it is the part that nobody can explain.", "المفروض تحل القضية. بدالها صارت الشي اللي ما قدر أحد يفسره.", "اليد توقف. العنوان يطلع فوق الصورة وهي شغالة (ثانيتين، بدون شاشة سودا).", "P W"),
]),
("المقعد 18E", [
 ("[steady, clear]", "ثابت وواضح", "November twenty-fourth, 1971. The day before Thanksgiving. At the airport in Portland, Oregon, a quiet man pays twenty dollars, in cash, for a one-way ticket to Seattle.", "24 نوفمبر 1971، اليوم اللي قبل عيد الشكر. في مطار بورتلاند، رجال هادي يدفع 20 دولار كاش لتذكرة روحة بس إلى سياتل.", "كاونتر المطار من فوق كتفه. يده تحط ورقة عشرين على الطاولة: نفس شكل الورقة اللي في الرمل.", "F H W"),
 ("[flat, a little cold]", "بارد شوي", "The name he gives is Dan Cooper. No one has ever proved that it was his.", "الاسم اللي عطاه: دان كوبر. وما أحد أثبت أبداً إنه اسمه.", "التذكرة من قريب والاسم ينكتب عليها بالأحمر.", "F H"),
 ("[observing]", "يراقب", "He takes the last row. Seat 18E. A dark suit. A black tie. Dark glasses. And on his knees, a cheap black briefcase.", "يجلس في آخر صف، مقعد 18E. بدلة غامقة، ربطة سودا، نظارة سودا، وعلى ركبته شنطة سودا رخيصة.", "الكاميرا تمشي في ممر الطيارة بين الركاب لين توصل له في الأخير.", "F I W"),
 ("[calm, tightening]", "هادي ويشتد", "As the jet leaves the ground, he hands a note to the flight attendant behind him. She thinks he's flirting. She drops it in her purse, unread.", "والطيارة تطلع، يعطي ورقة للمضيفة اللي وراه. تحسبه يتغزل، فتحطها في شنطتها بدون ما تقراها.", "الورقة تنتقل من يد ليد. الشنطة تتقفل عليها.", "W H1"),
 D("هو يلتفت نص لفة ويوطي صوته. وجهها يتغير.", ("cooper", "[low, calm]", "Miss. You'd better look at that note. I have a bomb.", "يا آنسة، الأحسن تشوفين الورقة. معي قنبلة.", "W")),
 ("[very controlled]", "مضبوط جداً", "He opens the briefcase, just enough. Eight red cylinders. A battery. And one bare wire, that he holds between his fingers.", "يفتح الشنطة شوي بس. ثمان أسطوانات حمرا، وبطارية، وسلك مكشوف ماسكه بين أصابعه.", "الشنطة تنفتح شق صغير، والضو الأحمر على وجهه ووجهها. أصابعه على السلك.", "I"),
 ("[grave, respectful]", "جاد وفيه احترام", "Another flight attendant takes the seat beside him. Her name is Tina Mucklow. She is twenty-two years old. For almost five hours, she'll be his only voice to the cockpit.", "مضيفة ثانية تجلس جنبه. اسمها تينا ماكلو وعمرها 22. لخمس ساعات تقريباً، هي صوته الوحيد عند الطيارين.", "تينا تقعد جنبه وتاخذ سماعة الهاتف. يدها ترتجف مرة وحدة ثم تثبت.", "I W"),
 D("تينا على سماعة الطيارة، عيونها على الشنطة. مكتوب صغير تحت: Dialogue from FBI interviews and witness accounts, some lines shortened", ("tina", "[quiet, controlled fear]", "We're being hijacked. He's got a bomb. And this is no joke.", "إحنا مخطوفين. معه قنبلة، والموضوع مو مزح.", "I")),
]),
("الثمن", [
 ("[precise]", "دقيق", "His demands are exact. Two hundred thousand dollars. Two back parachutes. Two front parachutes. All of it waiting on the ground, before the plane comes down.", "طلباته محددة: 200 ألف دولار، ومظلتين ظهر، ومظلتين صدر. وكلها جاهزة على الأرض قبل ما تنزل الطيارة.", "الظرف اللي انكتبت عليه الطلبات، والكلمات تطلع عليه وحدة وحدة.", "I W"),
 ("[thoughtful, uneasy]", "يفكر وقلقان", "Four parachutes, for one man. It means he might take someone with him. So nobody will dare to give him a broken one.", "أربع مظلات لرجال واحد. يعني ممكن ياخذ أحد معه. فما أحد بيتجرأ يعطيه مظلة خربانة.", "أربع مظلات على رف، وظل تينا ينعكس على وحدة منها.", "W H1"),
 ("[tense, patient]", "متوتر وصبور", "The passengers are told there is a small mechanical problem. For two hours, they circle in the rain, and look out at the lights, and nobody tells them why.", "قالوا للركاب فيه عطل بسيط. ساعتين يلفون في المطر ويناظرون الأنوار، وما أحد يقول لهم السبب الصدق.", "الطيارة تلف فوق أنوار المدينة في الليل. من الشباك: وجوه ركاب عاديين، وواحد يقرا مجلة.", "I W H1"),
 ("[quick, focused]", "أسرع ومركز", "Below them, a bank hands over ten thousand twenty-dollar bills. And the number on every single one is already on microfilm.", "تحتهم، البنك يسلم 10,000 ورقة من فئة العشرين. ورقم كل ورقة منها مصور من قبل على ميكروفيلم.", "رزم فلوس تنزل في كيس قماش أبيض. شريط فيلم يمر وعليه أرقام.", "K W H"),
 D("الاثنين جنب بعض، دخان سيجارة بينهم، والمطر على الشباك. هذي أطول لحظة هادية في الفيديو.", ("tina", "[quiet, careful]", "Why did you pick Northwest Airlines?", "ليه اخترت نورثويست؟", "I*"), ("cooper", "[low, almost amused]", "It's not because I have a grudge against your airline. It's just because I have a grudge.", "مو لأن عندي ضغينة على شركتكم. بس لأن عندي ضغينة.", "I")),
 ("[low, curious]", "منخفض وفضولي", "He never says against whom. When she asks where he's from, he gets angry, and won't answer. But he looks out of the window, and he knows, without being told, that the town below is Tacoma.", "ما قال ضد مين. ولما سألته من وين هو، انزعج وما جاوب. بس ناظر من الشباك، وعرف لحاله إن المدينة اللي تحت تاكوما.", "انعكاس وجهه بالنظارة على الشباك، وأنوار تاكوما تمر من خلاله.", "I"),
]),
("المقايضة", [
 ("[tight]", "مشدود", "At five forty-six, they land. The jet stops far from the terminal, where the light is weak.", "الساعة 5:46 ينزلون. الطيارة توقف بعيد عن المبنى، في مكان نوره ضعيف.", "الطيارة لحالها على مدرج مبلول. سيارة وحدة تقرب وأنوارها عليها.", "I W"),
 ("[holding breath]", "كاتم نفسه", "Tina walks out alone. She comes back dragging a white canvas bag down the aisle, past row after row of people who have no idea what is in it.", "تينا تطلع لحالها، وترجع تسحب كيس قماش أبيض في الممر، وتعدي صفوف ناس ما يدرون وش فيه.", "لقطة مميزة: من مستوى الأرض، الكيس يتسحب بين الكراسي، والركاب ينزلون روسهم يناظرونه.", "I"),
 ("[short release]", "راحة قصيرة", "He looks inside. And he lets every passenger go.", "يناظر داخله، ويخلي كل الركاب يطلعون.", "الركاب ينزلون الدرج للمطر. الشبابيك وراهم تتسكر ستايرها وحدة وحدة.", "I F"),
 ("[measured]", "بطيء", "She brings him the parachutes, one trip at a time, with a sheet of instructions. He tells her he doesn't need it.", "تجيب له المظلات على دفعات، ومعها ورقة تعليمات. يقول لها ما يحتاجها.", "الورقة تنمد له، ويده ترجعها بهدوء. الثانية تفحص حبال المظلة.", "I"),
 ("[quiet, ominous]", "هادي ومنذر", "But there has been a mistake. One of the four is a training dummy, from a skydiving school. It's sewn shut. It will never open.", "لكن صار غلط: وحدة من الأربع مظلة تدريب من مدرسة قفز، ومخيطة. مستحيل تنفتح.", "أربع مظلات على الكراسي. الكاميرا تقرب من خيط خياطة على وحدة منها.", "F W H1"),
 D("هو يعطي التعليمات بدون ما يرفع صوته، وتينا تكتب. مع كل جملة نشوف قطعة الطيارة اللي يتكلم عنها.", ("cooper", "[calm, exact]", "We're going to Mexico City. Gear down, flaps down. Altitude, under ten thousand feet. Cabin lights out. And everyone stays forward of the first class curtain.", "رايحين مكسيكو سيتي. العجلات نازلة، الجنيحات نازلة، والارتفاع تحت 10 آلاف قدم. أنوار المقصورة مطفية، والكل قدام ستارة الدرجة الأولى.", "I")),
 ("[realization]", "يستوعب", "Low. Slow. With the rear stairs open. He's describing how to jump from a Boeing 727. The airline isn't even sure those stairs can open in the air. He is.", "منخفض، وبطيء، والدرج الخلفي مفتوح. هو يوصف كيف تقفز من بوينغ 727. حتى الشركة مو متأكدة إن الدرج ينفتح في الجو. هو متأكد.", "رسمة الطيارة من الجنب مثل المخطط، والدرج تحت الذيل ينزل.", "I W H1"),
]),
("ورا الستارة", [
 ("[dark, slow]", "مظلم وبطيء", "Around seven forty, the jet climbs back into the storm. Three men in the cockpit. Tina. And him.", "حوالي 7:40 ترجع الطيارة للسما والعاصفة. ثلاث رجال في القمرة، وتينا، وهو.", "الطيارة تقلع في المطر، شبابيكها كلها مظلمة إلا القمرة.", "I W"),
 ("[tense, human]", "إنساني ومتوتر", "Four minutes later, he sends her to the cockpit, and tells her not to come back. She begs him to take the bomb with him.", "بعد أربع دقايق يرسلها للقمرة ويقول لا ترجعين. تترجاه ياخذ القنبلة معه.", "تينا واقفة في الممر المظلم، والشنطة على الكرسي بينهم.", "I"),
 ("[almost a whisper]", "شبه همس", "At the curtain, she turns around. He is standing in the aisle, with a cord tied around his waist. She is the last person known to have seen him.", "عند الستارة تلتفت. هو واقف في الممر، وحبل مربوط على خصره. هي آخر شخص معروف إنه شافه.", "لقطة مميزة: من عينها، الستارة تتسكر ببطء على ظله لين يختفي.", "I W"),
 ("[clear, building]", "واضح ويتصاعد", "Now look at that plane. In the front, four people, behind a locked door. Behind them, a long, dark, empty cabin. And one man they cannot see.", "الحين شوف الطيارة. قدام: أربع أشخاص ورا باب مقفول. وراهم: مقصورة طويلة ومظلمة وفاضية، ورجال ما يقدرون يشوفونه.", "لقطة مميزة: الطيارة مقطوعة من الجنب وهي طايرة. نور دافي في القمرة، ظلام في الباقي، وهو لحاله في الذيل.", "I"),
 ("[tight]", "مشدود", "A red light comes on. The stairs are open.", "لمبة حمرا تولع. الدرج انفتح.", "اللمبة الحمرا على وجوه الطيارين. في نفس المقطع: الدرج ينزل والريح تدخل.", "I W"),
 D("نفس المقطع من الجنب: الطيار قدام ماسك السماعة، وكوبر ورا ماسك الثانية.", ("pilot", "[tense, over intercom]", "Can you hear me? Is there anything we can do for you?", "تسمعني؟ فيه شي نقدر نسويه لك؟", "I*"), ("cooper", "[flat, over intercom]", "No.", "لا.", "I*")),
 ("[slow, final]", "بطيء ونهائي", "It is the last word anyone ever hears from him.", "هذي آخر كلمة سمعها منه أحد.", "السماعة متدلية وتتأرجح في الريح.", "I"),
 ("[tense, then still]", "متوتر ثم يسكن", "At about eight thirteen, the tail of the jet kicks upward. The pilots push it level. One of them says it could have been the hijacker, leaving.", "حوالي 8:13 يرتفع ذيل الطيارة فجأة. الطيارين يعدلونها. واحد منهم يقول: يمكن هذا الخاطف وهو يطلع.", "اللقطة الأيقونية الثانية «الومضات الثلاث»، 7 ثواني قبل الكلام، بدون معلق ولا موسيقى. كاميرا ثابتة في الممر المظلم. برقة: واقف عند الدرج وظهره لنا. برقة: لف وجهه ويناظرنا. برقة: ما فيه أحد، وربطته باقية على مقعد 18E. بعدها يرتفع الذيل ويبدأ المعلق.", "I W"),
 ("[pressing]", "ضاغط", "But they can't be sure. And if they're wrong, there is still a man with a bomb behind that door. So nobody opens it. For almost three hours.", "بس مو متأكدين. ولو كانوا غلطانين، للحين فيه رجال معه قنبلة ورا الباب. فما فتحه أحد، ثلاث ساعات تقريباً.", "الأربعة في القمرة يناظرون الباب. عقارب الساعة تمشي. المقطع من الجنب: ورا الباب ما فيه إلا الريح.", "I W"),
 D("قبل النزول في رينو. تينا على السماعة، والمقصورة وراها فاضية ومظلمة.", ("tina", "[pleading, controlled]", "Sir. We are going to land now. Please, put up the stairs.", "يا سيدي، بننزل الحين. لو سمحت ارفع الدرج.", "I")),
 ("[empty]", "فاضي", "In Reno, Nevada, they open the door. There is no one there.", "في رينو، نيفادا، فتحوا الباب. ما فيه أحد.", "أنوار المقصورة تولع مرة وحدة. كراسي فاضية لين الأخير.", "I W"),
 ("[intrigued]", "مشدود للتفاصيل", "He had asked for his note back. He'd even asked for an empty matchbook. But on his seat, he left a black clip-on tie. In the ashtray, eight cigarettes. And two parachutes, one of them cut open for its cord.", "كان طلب ورقته ترجع له، وحتى علبة كبريت فاضية. بس ترك على كرسيه ربطة سودا، وفي الطفاية ثمان سجاير، ومظلتين وحدة منها مقطوعة عشان حبلها.", "الأغراض وحدة وحدة تحت كشاف، على المقعد 18E.", "I W F"),
 ("[low]", "منخفض", "The dummy, the one that could never open, is gone.", "أما المظلة المخيطة، اللي ما تنفتح، ما لقوها.", "الكشاف يوقف على مكان فاضي بين المظلتين.", "F W"),
]),
("المطاردة", [
 ("[cold, plain]", "بارد ومباشر", "The air he jumped into was far below freezing. Under him, cloud, rain, and miles of black forest. On his feet, ordinary shoes.", "الهوا اللي قفز فيه تحت التجمد بكثير. وتحته سحاب ومطر وأميال من الغابة السودا. وفي رجوله جزمة عادية.", "الكاميرا تطيح لحالها من السحاب للغابة، وما فيه أحد. فجر رمادي يطلع.", "I F W"),
 ("[driving]", "مندفع", "Soldiers search the woods on foot. A small submarine searches the bottom of a lake. The Air Force sends its fastest spy plane to photograph the route.", "جنود يمشطون الغابة على رجولهم. غواصة صغيرة تفتش قاع بحيرة. والقوات الجوية ترسل أسرع طيارة تجسس عندها تصور المسار.", "ثلاث لقطات سريعة: صف جنود وكشافات بين الشجر، نور تحت الموية، ظل طيارة سودا فوق السحاب.", "W"),
 ("[sharp]", "حاد", "They fly the same jet again, and push a heavy weight off the stairs. The tail kicks, exactly the way the crew remembered. So they know when he jumped. They just can't find where he came down.", "طيروا نفس الطيارة ودفوا ثقل من الدرج، وارتفع الذيل مثل ما وصف الطاقم. فعرفوا متى قفز، بس ما عرفوا وين نزل.", "الثقل يطيح من الدرج والذيل يرتفع، نفس زاوية لقطة القفزة.", "W"),
 ("[flat, finishing]", "بارد", "No body. No parachute. No briefcase. The numbers of the stolen bills are published for the whole country to check. Not one of them turns up.", "لا جثة، ولا مظلة، ولا شنطة. ونشروا أرقام الفلوس المسروقة للبلد كلها. ولا ورقة وحدة طلعت.", "جريدة عليها صفوف أرقام، وأصبع يمشي على رقم ورقة عشرين في محل. ما يطابق.", "W"),
 ("[turning]", "يقلب الفكرة", "So he must be dead. Except that the next year, five other hijackers do the same thing. All five jump. And all five land alive.", "أجل أكيد مات. إلا إن السنة اللي بعدها، خمسة خاطفين ثانين سووا نفس الشي. الخمسة قفزوا، والخمسة نزلوا أحياء.", "خمس مظلات تنفتح وحدة ورا الثانية في سما ليل، وخمس أصفاد تتقفل.", "W"),
 ("[weighing it]", "يوزنها", "The agent who led the search in Portland had believed that Cooper was killed. After that, he put the odds at fifty-fifty.", "المحقق اللي قاد البحث في بورتلاند كان مقتنع إن كوبر مات. بعدها قال: خمسين بالمية.", "عملة تلف على خريطة الغابة وما تطيح على وجه.", "W"),
]),
("الرمل", [
 ("[softer, daylight]", "أنعم، نور نهار", "Then, February tenth, 1980. A family is out by the Columbia River. Their son Brian, who is eight, is smoothing the sand, so they can light a fire.", "ثم 10 فبراير 1980. عائلة عند نهر كولومبيا. ولدهم براين، عمره 8، يسوي الرمل عشان يولعون نار.", "لقطة مميزة قبلها: كاميرا ثابتة على نفس الرمل، والسنين تمر عليه (موية تطلع وتنزل، ثلج، صيف) لين تدخل يد الولد.", "H W"),
 ("[slowing down]", "يبطي", "His arm catches on something. Three packets of twenty-dollar bills. Rotting. Some of them black. And still held together by rubber bands.", "يده تعلق بشي. ثلاث رزم من فئة العشرين. متعفنة، وبعضها أسود، وللحين ماسكتها مطاطات.", "نفس يد أول الفيديو ونفس الزاوية. وهالمرة نشوف وجهه.", "H W P"),
 ("[controlled excitement]", "إثارة مكتومة", "The FBI checks the numbers. It's Cooper's money. Five thousand, eight hundred dollars, still in the order the bank had packed it.", "الـFBI يطابق الأرقام. فلوس كوبر. 5,800 دولار، وللحين بنفس ترتيب البنك.", "شريط الميكروفيلم يرجع ويوقف، والرقم يطابق الورقة المتآكلة.", "F H W"),
 ("[small, unsettling]", "صغيرة وتقلق", "Two of the packets are complete, a hundred bills each. The third is ten bills short.", "رزمتين كاملات، في كل وحدة 100 ورقة. والثالثة ناقصة عشر.", "ثلاث رزم على طاولة بيضا. الثالثة أنحف.", "H W"),
 ("[pointing, puzzled]", "يأشر وهو محتار", "But look at where it is. This is where they first searched for him. The river there meets the Columbia here, below the beach. For the money to float to this sand, it would've had to travel upstream.", "بس شوف وينها. هنا المنطقة اللي دوروه فيها أول. ونهرها يصب في كولومبيا هنا، تحت الشط. يعني عشان توصل الفلوس لهالرمل، لازم تمشي عكس التيار.", "خريطة مرسومة من فوق كأنها مكان حقيقي، والنهر يتحرك. سهم صغير يحاول يطلع عكس الموية ويرجع.", "H W"),
 ("[steady]", "ثابت", "So maybe he came down somewhere else. They search another valley, higher up the river. Nothing.", "يمكن نزل في مكان ثاني. فتشوا وادي ثاني أعلى النهر. ولا شي.", "ضباب يطلع من وادي أخضر، وكشافات ترجع فاضية.", "W"),
 ("[like a riddle]", "مثل اللغز", "Then the clues begin to disagree. The rubber bands are still there. In open water, the lead agent said, they would've rotted within a few years. So the money came early.", "ثم بدت الأدلة تتعارض. المطاطات للحين موجودة. وفي الموية، على كلام المحقق، كانت بتتعفن خلال سنوات قليلة. يعني الفلوس وصلت بدري.", "مطاط يتشقق من قريب جداً.", "W P"),
 ("[contradicting himself]", "يعارض نفسه", "But a geologist studied the layers of sand. He said the opposite. The money came late, years after the jump.", "لكن جيولوجي درس طبقات الرمل وقال العكس: الفلوس وصلت متأخرة، بعد القفزة بسنين.", "مقطع في الرمل: طبقات تنرص فوق بعض، والرزم في الطبقة اللي فوق.", "W"),
 ("[quiet awe]", "رهبة هادية", "And in 2020, scientists reported what they saw on one of the bills, under a microscope. Tiny algae. The kind that blooms in that river in May and June. Cooper jumped in November.", "وفي 2020 نشر علماء اللي شافوه على ورقة منها تحت المجهر: طحالب صغيرة جداً، من النوع اللي يكثر في النهر في مايو ويونيو. وكوبر قفز في نوفمبر.", "لقطة مميزة: الكاميرا تدخل جوا الورقة لين تصير الألياف مثل غابة، وفيها نجوم زجاجية صغيرة.", "P"),
 ("[slow, chilling]", "بطيء ويقشعر", "If they're right, that money stayed out of the river for months. Somewhere. And we do not know where. Or whether anyone was with it.", "إذا كلامهم صح، الفلوس قعدت شهور برا النهر. في مكان ما. وما ندري وين، ولا إذا كان معها أحد.", "كيس قماش أبيض في مكان مظلم ما نعرفه. الكاميرا تبعد وما تقول وين.", "P"),
]),
("النهاية المفتوحة", [
 ("[even, closing in]", "متزن ويقرب", "Years later, the FBI went back for the eight cigarettes, hoping for DNA. The cigarettes no longer existed. They had been lost, in the FBI's own hands.", "بعد سنين رجع الـFBI للسجاير الثمان يبي DNA. السجاير ما عاد لها وجود. ضاعت وهي عند الـFBI نفسه.", "درج أدلة ينفتح، وفيه ظرف فاضي.", "W"),
 ("[flat]", "بارد", "In 2016, after forty-five years, and more than a thousand suspects, the bureau stopped actively looking. It never had a name.", "في 2016، بعد 45 سنة وأكثر من ألف مشتبه، وقف المكتب البحث النشط. وما طلع باسم.", "وجوه بدون ملامح تمر، وكل وحدة تنشطب. الأخيرة: النظارة السودا.", "F W"),
 ("[balanced, two sides]", "كفتين", "One agent believed he drowned in a lake. Another one told a newspaper: I think he slept in his own bed that night.", "محقق كان يعتقد إنه غرق في بحيرة. وثاني قال لجريدة: أظنه نام في فراشه ذيك الليلة.", "الشاشة نصين: قاع بحيرة مظلم فيه حبال مظلة، وشباك بيت فيه نور ينطفي.", "W"),
 ("[asking, not answering]", "يسأل وما يجاوب", "If he died, what carried his money to that beach? And if he lived, why would he leave it there?", "إذا مات، وش اللي جاب فلوسه لهالشط؟ وإذا عاش، ليه يخليها هناك؟", "الشط فاضي وقت الغروب، وآثار رجول وحدة تمشي للموية. أو منها.", ""),
 ("[soft, final]", "ناعم ونهائي", "Nine thousand, seven hundred and ten of those bills are still missing. The numbers are still on the list. And somewhere, the next one is waiting to be found.", "9,710 ورقة منها للحين مفقودة. والأرقام للحين في القايمة. وفي مكان ما، الورقة الجاية تنتظر أحد يلقاها.", "رمل ساكن. الريح تكشف طرف ورقة خضرا، ثم ترجع تغطيها.", "H F K"),
]),
]
WPS = 1227 / 540  # words per second of episode 3, pauses included
if __name__ == "__main__":
    F = flat(); N = sum(x[1] is None for x in F); W = sum(len(x[3].split()) for x in F); K = sum(len(x[3]) + len(x[2]) + 1 for x in F if not x[1])
    hhmm = lambda s: f"{int(s // 60)}:{int(s % 60):02d}"
    o = [f"""# سكربت الفيديو 4: الرجال اللي قفز من الطيارة (D.B. Cooper)

**الحالة:** معتمد، والصوت تولّد كامل (`voice/`). {N} سطر للمعلق و{len(F) - N} جمل للشخصيات، {W} كلمة، ومدة الصوت على خط الزمن 9:20. الملف يتولد من `script.py`.

**العنوان المقترح:** He Jumped Out of a Plane With $200,000. No One Ever Found Him.

**القاعدة:** جدي وغامض، بدون ضحك. الأشخاص حقيقيين، فكل جملة تنقال على لسانهم من مقابلات الـFBI أو الشهود، ومكتوب على الشاشة وفي الوصف إن بعضها مختصر.
"""]
    k = d = 0; t = 0.0
    for name, L in C:
        o.append(f"\n## {name} ({hhmm(t)})\n")
        for l in L:
            if isinstance(l, D):
                d += 1; o.append(f"**حوار {d}**\n")
                for w, tag, en, ar, src in l.lines: o.append(f"- **{WHO[w]}:** {en}  \n  {ar}"); t += len(en.split()) / WPS
                o.append(f"\n**الشاشة:** {l.pic}\n")
            else:
                k += 1; t += len(l[2].split()) / WPS
                o.append(f"**{k}.** {l[2]}\n\n> {l[3]}\n\n**الإحساس:** {l[1]}  \n**الشاشة:** {l[4]}\n")
    o.append("\n## المصادر\n\n| السطر | المصدر |\n|---|---|"); k = d = 0
    for _, L in C:
        for l in L:
            if isinstance(l, D):
                d += 1; o.append(f"| حوار {d} | {'، '.join(dict.fromkeys(S[x[4].rstrip('*')] + (' (السؤال أو الرد مذكور في المحضر بدون نصه الحرفي)' if x[4].endswith('*') else ' (الكلام منصوص)') for x in l.lines))} |")
            else:
                k += 1
                if l[5]: o.append(f"| {k} | {'، '.join(S[x] for x in l[5].split())} |")
    o.append(open("SOURCES.md", encoding="utf8").read())
    open("SCRIPT.md", "w", encoding="utf8").write("\n".join(o)); print(N, "narration", len(F) - N, "dialogue", W, "words", hhmm(W / WPS), K, "narration chars; dialogue chars", sum(len(x[3]) + len(x[2]) + 1 for x in F if x[1]))

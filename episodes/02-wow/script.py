# Episode 2 script: one source for the narration text, the review page and the shot plan. python3 script.py
import html, re, textwrap
S = [
("open", "اللقطة المشوقة", "A printer wakes up", [
("In the summer of 1977, in a quiet room in Ohio, a printer wakes up. Nobody is watching. For seventy-two seconds, something out in space gets louder... and louder... and then it's gone. The printer types six characters. And then, nothing. Nothing that night. Nothing that year. Nothing, for almost fifty years.",
 "صيف 1977، غرفة هادية في أوهايو، وطابعة تشتغل لحالها وما أحد يشوفها. لمدة 72 ثانية، شي في الفضاء يعلى صوته ويعلى… ثم يختفي. تطبع ستة رموز، وبعدها صمت لحوالي خمسين سنة.",
 "غرفة مظلمة، نور القمر، الورق يتحرك لحاله. الكاميرا تقرب على الرموز وهي تنطبع حرف حرف، ثم ثبات تام."),
("People have chased that signal with some of the biggest telescopes on Earth. They've blamed a satellite, a comet, and a dead star. They even wrote back. And somewhere in the middle of all this, somebody built a golf course.",
 "ناس لاحقوا الإشارة بأكبر التلسكوبات. اتهموا قمر صناعي، ومذنّب، ونجم ميت. وحتى ردوا عليها! وفي نص القصة، أحد بنى ملعب قولف.",
 "ست لقطات خاطفة، كل وحدة ثانية: صحون تلتفت، مذنّب يعرق في غرفة تحقيق، نجم ينفجر، جوال يرسل للسما، جرافة، كرة قولف تطيح جنب التلسكوب."),
("These are the strangest seventy-two seconds in the history of astronomy. And nobody knows what they were.",
 "أغرب 72 ثانية في تاريخ الفلك، وما أحد يعرف وش كانت.",
 "قلم أحمر يرسم دائرة، وتطلع كلمة Wow! ككتابة على الورقة. هذا هو العنوان."),
]),
("ear", "التلسكوب والمتطوع", "Big Ear", [
("Let's back up. Outside a small town in Ohio, there's a telescope that doesn't look like a telescope. It looks like a parking lot with a fence at each end. It's bigger than three football fields. And it was built by college students, for about a dollar forty an hour. Its name is Big Ear.",
 "نرجع للبداية. برّا بلدة صغيرة في أوهايو فيه تلسكوب ما يشبه التلسكوبات، كأنه موقف سيارات بسور من كل طرف. أكبر من ثلاثة ملاعب كرة قدم أمريكية، وبناه طلاب جامعة بأجر دولار وأربعين سنت بالساعة. اسمه «الأذن الكبيرة».",
 "الكاميرا تطير فوق المزارع وتكشف المبنى. طلاب مرهقين يشيلون صفايح ألمنيوم، وواحد يستلم راتبه ويطالع القروش بحزن."),
("In 1972, the government cuts the money. And an astronomer named Jerry Ehman loses his job. So now there's a giant telescope, with no budget, and nothing to lose. The team points it at the one question nobody will pay for. Is anybody out there? And Jerry? He does what any of us would do after getting fired. He comes back to work. For free.",
 "سنة 1972 الحكومة تقطع التمويل، والفلكي جيري إيمان يفقد وظيفته. صار عندهم تلسكوب عملاق بدون ميزانية، فوجهوه للسؤال اللي ما أحد يدفع له: فيه أحد هناك؟ وجيري سوّى اللي يسويه أي واحد انطرد… رجع يداوم ببلاش.",
 "مقص كبير يقص كيس فلوس. جيري يطلع من الباب بصندوق أغراضه، الباب يتسكر، ثانية صمت، ثم يرجع يدخل بنفس الصندوق وابتسامة."),
("Every few days, a stack of paper lands in front of him. Page after page of numbers. Mostly ones. Some twos. Lots of blanks. It's like reading the phone book, for a town where nobody lives.",
 "كل كم يوم توصله رزمة ورق، صفحات أرقام. أغلبها واحد، وشوي اثنين، وفراغات كثيرة. كأنك تقرأ دليل تلفونات لبلدة ما فيها أحد.",
 "الورق يتكوم أعلى من راسه. عيونه نص مسكرة، والقهوة تبرد، والساعة تلف بسرعة."),
("Then, a few days after August fifteenth, he turns a page. And he stops. He grabs a red pen. He circles six characters. And next to them, this calm, careful scientist writes one word. Wow. So... what did he see?",
 "بعد 15 أغسطس بكم يوم، يقلب صفحة ويوقف. يمسك قلم أحمر ويحوّط ستة رموز، ويكتب جنبها هالعالم الهادي كلمة وحدة: Wow! طيب وش شاف؟",
 "يده تتجمد. تكبير على عيونه وهي تتوسع، والورقة تنعكس فيها. ثم القلم من قريب، والكاميرا تغوص داخل الرموز."),
]),
("code", "وش معنى 6EQUJ5", "It's a volume knob", [
("Six, E, Q, U, J, five. It looks like a password. It looks like a secret code. But it isn't a message at all. It's a volume knob.",
 "شكلها كلمة سر، أو شفرة. لكنها مو رسالة أصلاً. هي مؤشر صوت.",
 "جاسوس كرتوني يحاول يفك الشفرة بعدسة، ثم الرموز تلف وتتحول لمفتاح صوت، ووجهه يخيب."),
("Every twelve seconds, the computer wrote down how loud the sky was. Quiet sky? It prints a blank, or a one. A little louder? Two. Three. Four. But the computer only had room for one character. So after nine, it ran out of numbers, and switched to letters. A means ten. B means eleven. And so on.",
 "كل 12 ثانية يسجل الكمبيوتر قوة صوت السما. هدوء؟ فراغ أو واحد. أعلى شوي؟ اثنين، ثلاثة. لكن المكان يكفي لرمز واحد، فبعد التسعة يبدأ بالحروف: A يعني 10، وB يعني 11.",
 "كمبيوتر السبعينات له وجه، يسمع بسماعة ويحط مكعبات فوق بعض. عند العشرة يحتار، ثم يطلع حرف A بفخر."),
("Now read it again. Six. Fourteen. Twenty-six. Thirty. Nineteen. Five. It rises, it peaks, and it fades. At the top, at that letter U, it's thirty times louder than the empty sky behind it. It was the strongest reading they had ever seen.",
 "اقرأها مرة ثانية: 6، 14، 26، 30، 19، 5. تطلع وتوصل القمة ثم تنزل. عند حرف U كانت أقوى من هدوء السما بثلاثين مرة، أعلى قراءة شافوها.",
 "الرموز تصير أعمدة 3D ترتفع من الأرض مثل عمارات، وجيري يركض فوقها كأنها درج، ويوقف على القمة وشعره يطير."),
("But the loudness isn't the strange part. The strange part is the clock. Seventy-two seconds. Not seventy. Not eighty. Exactly the number you'd get... if it came from the stars.",
 "بس الغريب مو قوة الصوت، الغريب هو الوقت: 72 ثانية بالضبط، وهو نفس الرقم اللي بيطلع لو كانت جاية من النجوم.",
 "ساعة إيقاف عملاقة توقف على 72. الأنوار تطفي حولها وتطلع النجوم."),
]),
("finger", "بصمة النجوم", "The right time, the right station", [
("Big Ear can't turn its head. It's bolted to Ohio. So it lets the Earth do the work. The planet spins, and the sky slides by, like the view from a train window. Any one spot stays in view for seventy-two seconds. Louder for thirty-six. Quieter for thirty-six.",
 "التلسكوب ثابت وما يقدر يلتفت، فيخلي الأرض تشتغل عنه. الأرض تدور والسما تمر قدامه مثل المنظر من شباك القطار. أي نقطة تبقى قدامه 72 ثانية: يعلى صوتها 36 وينزل 36.",
 "التلسكوب راكب قطار فوق كوكب صغير يدور، والنجوم تمر من الشباك. نجمة وحدة تمر ومؤشر الصوت يطلع وينزل معها."),
("A radio in a truck doesn't do that. A plane doesn't do that. The microwave in the break room definitely doesn't do that. But something fixed among the stars does exactly that. And this signal matched it, almost perfectly.",
 "راديو الشاحنة ما يسوي كذا، ولا الطيارة، ولا ميكرويف غرفة الاستراحة أكيد. بس شي ثابت بين النجوم يسوي كذا بالضبط، والإشارة طابقته تقريباً.",
 "ثلاث لقطات سريعة: شاحنة، طيارة، ميكرويف يطلع منه بوريتو والموظف مستغرب. ثم منحنيين ينطبقون على بعض."),
("And it gets stranger. The signal showed up on just one narrow channel. Right beside the most famous number in astronomy. Fourteen hundred and twenty megahertz. That's the note that hydrogen sings. And hydrogen is the most common stuff in the universe. So back in 1959, two physicists had an idea. If aliens ever wanted to say hello, they'd pick the one station that everybody, everywhere, already knows.",
 "والأغرب إنها طلعت على قناة ضيقة وحدة، جنب أشهر رقم في الفلك: 1420 ميقاهرتز، النغمة اللي يصدرها الهيدروجين، أكثر مادة في الكون. وسنة 1959 قال عالمين: لو الكائنات الفضائية تبي تسلّم، بتختار المحطة اللي يعرفها الكل.",
 "راديو عملاق مؤشره يتحرك في المجرة. ذرات هيدروجين صغيرة لها وجوه تغني نفس النغمة في كورال. عالمين على سبورة ينظرون لبعض: فكرة!"),
("And on Earth, that station is off limits. Nobody is allowed to broadcast there. We keep it quiet on purpose, so astronomers can listen. So. The right timing. The right station. If this were a movie, this is where the spaceship lands. But then... they checked the other ear.",
 "وعلى الأرض هالمحطة ممنوعة. ما يحق لأحد يبث عليها عشان الفلكيين يسمعون. يعني التوقيت صح والمحطة صح. لو كان فيلم، هنا تنزل المركبة. لكن… راحوا يشيكون على الأذن الثانية.",
 "حارس مكتبة يسكّت الكل على المحطة. ضوء قوي من السما، الكل يرفع راسه، موسيقى فخمة… ثم تنقطع فجأة مع لقطة بوقين جنب بعض."),
]),
("horn", "الأذن الثانية", "Three minutes later", [
("Big Ear had two ears. Two metal horns, side by side. So everything in the sky got heard twice. First by one horn. And then, about three minutes later, by the other. Somewhere in that pile of paper, there should be a second Wow.",
 "التلسكوب له أذنين، بوقين معدن جنب بعض. فكل شي في السما ينسمع مرتين، والفرق حوالي 3 دقايق. يعني لازم فيه Wow ثانية في كومة الورق.",
 "البوقين كأنهم توأم لهم عيون. نجمة تمر على الأول فيبتسم، ثم على الثاني فيبتسم. جيري يغوص في كومة الورق وما يطلع منه إلا رجوله."),
("Jerry looks. And he looks again. One ear heard a shout. The other ear heard... nothing. So in those three minutes, something either switched on, or switched off. And here's the painful part. The computer never wrote down which ear it was.",
 "جيري يدور ويعيد. أذن سمعت صرخة، والثانية ما سمعت شي. يعني خلال 3 دقايق فيه شي اشتغل أو انطفى. والمؤلم إن الكمبيوتر ما سجل أي أذن سمعت.",
 "صمت كامل ثانيتين. البوق الثاني يهز راسه بالنفي. جيري يلتفت على الكمبيوتر، والكمبيوتر يطالع السقف ويصفّر."),
("So they go back to the same spot in the sky. Again, and again. \"We should have seen it again,\" Jerry said later, \"when we looked for it fifty times.\" They never did.",
 "رجعوا لنفس المكان مرات. قال جيري بعدين: «كان لازم نشوفها مرة ثانية لما دورنا عليها خمسين مرة». وما شافوها أبداً.",
 "تقويم أوراقه تطير، والعداد من 1 إلى 50، ووجه جيري يتغير من حماس إلى تعب ولحيته تطول."),
("By the way, that was quite a week. The day after the signal, Elvis died. And five days after it, NASA launched Voyager Two, carrying a golden record. A message, for aliens. So in the very same week, we sent a hello into space. And maybe... we missed one.",
 "وبالمناسبة، كان أسبوع عجيب. ثاني يوم مات إلفيس. وبعد 5 أيام من الإشارة أطلقت ناسا فويجر 2 ومعها قرص ذهبي، رسالة للكائنات الفضائية. يعني بنفس الأسبوع أرسلنا «مرحبا» للفضاء، ويمكن… فاتتنا وحدة.",
 "جريدة تلف وتوقف. صاروخ ينطلق. القرص الذهبي يطلع يمين، وموجة إشارة نازلة يسار، يتقاطعون في الفضاء وما يشوفون بعض."),
]),
("suspects", "طابور المشتبه فيهم", "The lineup", [
("So, who did it? Let's bring in the suspects. Number one. A satellite. They're loud, and there are plenty of them up there. But satellites move. They race across the sky. This thing sat still, like a star. And nobody was supposed to be on that channel. You can go. For now.",
 "طيب مين الفاعل؟ دخّلوا المشتبه فيهم. الأول: قمر صناعي. صوته عالي وعددهم كثير، بس الأقمار تتحرك بسرعة، وهذا كان ثابت مثل نجمة. تقدر تروح… الحين.",
 "غرفة تحقيق، ضوء أصفر، جدار مخطط بالأطوال. قمر صناعي بعيون متوترة ماسك لوحة رقم، ما يقدر يوقف مكانه."),
("Number two. An airplane. Same problem. Planes are many things, but they are not patient.",
 "الثاني: طيارة. نفس المشكلة. الطيارات فيها صفات كثيرة، بس الصبر مو منها.",
 "طيارة تطالع ساعتها وتتأفف وتطير من الشباك."),
("Number three. Space junk. Maybe a signal from Earth hit a piece of trash, and bounced back down. For a while, Jerry liked this one. Then he worked it out. The junk would have to hang there, perfectly still, not even spinning, like it was posing for a photo. Even Jerry let it go.",
 "الثالث: خردة فضائية. يمكن إشارة من الأرض ضربت فيها ورجعت. جيري مال لهالفكرة فترة، ثم حسبها: لازم الخردة تكون ثابتة تماماً وما تدور، كأنها تتصور. حتى جيري تركها.",
 "قطعة خردة تحاول توقف ثابتة للصورة وتهتز، فلاش كاميرا، تنهار لقطع."),
("And number four. No fingerprints. No alibi. And no evidence, either. Have a seat. We'll come back to you.",
 "والرابع… بدون بصمات، ولا عذر، ولا دليل بعد. اجلس، بنرجع لك.",
 "الباب ينفتح ببطء ودخان. كائن فضائي صغير يدخل بأدب، يجلس، ورجوله ما توصل الأرض. يطالع الكاميرا ويرمش."),
]),
("hunt", "الصياد والمذنّب", "The hunter and the comet", [
("While the suspects walked free, one man took the case personally. Robert Gray wasn't a professional astronomer. He was a data analyst. And he could not let it go. In the nineties, he got time on the Very Large Array, in New Mexico. Twenty-seven giant dishes. More than a hundred times more sensitive than Big Ear. He pointed them right at the spot. And he heard nothing.",
 "وفي رجال أخذ القضية بشكل شخصي: روبرت غراي. مو فلكي محترف، محلل بيانات، وما قدر يتركها. في التسعينات حصل وقت على 27 صحن عملاق في نيومكسيكو، أدق من الأذن الكبيرة بأكثر من مئة مرة. وجهها للمكان… وما سمع شي.",
 "غراي قدام جدار صور وخيوط حمراء. لقطة ضخمة: 27 صحن تلتفت مع بعض وقت الغروب. وجهه وهو يسمع، ثم ينزل السماعة ببطء."),
("In 2022, two more telescopes tried. They picked a star that looks a lot like our own sun, in the right part of the sky. Nothing.",
 "وفي 2022 جربوا تلسكوبين على نجمة تشبه شمسنا في نفس الجهة. ولا شي.",
 "نجمة صغيرة لطيفة تحت ضوء كشاف قوي، تهز أكتافها: مو أنا."),
("But the biggest headline came in 2017. Breaking news. Case closed. An astronomer named Antonio Paris says it was a comet. One that nobody had even discovered yet, back in 1977. The headlines loved it. There was just one small issue. Almost nobody agreed with him. Astronomers said a comet couldn't be that bright, or that quick. And Jerry pointed out that a comet would have been there for the second ear, too. The comet walks.",
 "بس أكبر عنوان كان في 2017. خبر عاجل: القضية انحلت! فلكي اسمه أنطونيو باريس يقول إنه مذنّب ما كان مكتشف سنة 1977. العناوين حبّته، بس فيه مشكلة صغيرة: تقريباً ما أحد وافقه. قالوا المذنّب ما يكون بهالقوة ولا بهالسرعة، وجيري نبّه إن الأذن الثانية كان لازم تسمعه بعد. المذنّب براءة.",
 "نشرة أخبار كرتونية. المذنّب مقبوض عليه وذيله يرش ثلج على الأرض. فلكيين كلهم يرفعون لوحة «لا». يطلع من القسم فرحان ويترك بركة ماء."),
("So why not just go back to Big Ear, and listen again? Because by then... Big Ear was gone.",
 "طيب ليش ما نرجع للأذن الكبيرة ونسمع مرة ثانية؟ لأنها… راحت.",
 "نفس لقطة المزرعة من البداية، نفس الزاوية. بس المكان فاضي."),
]),
("golf", "ملعب القولف", "Eighteen holes", [
("Here's the thing. The land under the telescope got sold. And the new owners looked at the longest-running search for alien life in history... and they saw a golf course.",
 "الأرض اللي تحت التلسكوب انباعت. والملاك الجدد طالعوا أطول بحث عن حياة خارج الأرض في التاريخ… وشافوا ملعب قولف.",
 "رجال ببدلة يحط إطار صورة بيديه حول التلسكوب، وداخل الإطار يتحول المنظر لعشب وعلم وحفرة."),
("In 1998, Big Ear was taken apart, piece by piece. And the golf course next door got a little bigger.",
 "سنة 1998 انفك التلسكوب قطعة قطعة، وملعب القولف اللي جنبه كبر شوي.",
 "رافعة تشيل أحد البوقين التوأم، والثاني يودعه بنظرة. العشب يفرش مثل سجادة فوق المكان."),
("So today, at the exact place where we heard the strangest signal ever recorded, people still stare up at the sky. They're looking for their ball.",
 "واليوم، في نفس المكان اللي سمعنا فيه أغرب إشارة، الناس لسا ترفع راسها للسما… تدور على الكرة.",
 "لاعب قولف يطالع السما بخشوع والموسيقى حالمة، ثم طق! الكرة على راسه."),
]),
("reply", "رد البشر", "We wrote back", [
("But we weren't done embarrassing ourselves. August fifteenth, 2012. The signal turns thirty-five. And humanity decides it's finally time to answer. Think about that. One possible hello from the stars. Thirty-five years to plan what to say. And what did we send? Tweets.",
 "وما خلصنا إحراج. 15 أغسطس 2012، عمر الإشارة 35 سنة، والبشرية تقرر ترد. تخيل: «مرحبا» محتملة من النجوم، و35 سنة نجهز الجواب. وش أرسلنا؟ تغريدات.",
 "مجلس علماء مهيب حول طاولة، كلهم يفكرون بعمق. مراهق في الزاوية يرفع جواله. الكل يهز راسه موافق."),
("Thousands of them. Plus a few videos from celebrities. They were beamed out from Arecibo, in Puerto Rico, one of the most powerful radio dishes ever built. And then, according to the man who ran it... the transmitter overheated. Nobody knows how many tweets made it out. So right now, flying away from us at the speed of light, there might be half a joke.",
 "آلاف التغريدات، ومعها فيديوهات مشاهير. انطلقت من أريسيبو في بورتوريكو، من أقوى الصحون. ثم، حسب كلام مديره وقتها، جهاز الإرسال سخن وتعطل. ما أحد يعرف كم تغريدة وصلت. يعني الحين يمكن فيه نص نكتة طايرة في الفضاء بسرعة الضوء.",
 "الصحن العملاق وسط الغابة يطلق شعاع فقاعات كلام. الجهاز يحمر ويطلع دخان، واحد يهوّي عليه بورقة. آخر فقاعة تطلع مقصوصة."),
("And Arecibo? In 2020, its cables failed, and it came crashing down. So the telescope that heard the signal is a golf course. And the telescope that answered it is gone. If somebody ever calls back... we've lost both phones.",
 "وأريسيبو؟ سنة 2020 انقطعت كيابله وطاح. يعني التلسكوب اللي سمع صار ملعب قولف، واللي رد انهدم. لو أحد دق علينا مرة ثانية… ضيعنا الجوالين.",
 "الكيابل تنقطع وحدة وحدة، والمنصة تطيح ببطء، غبار. ثم الكائن الفضائي ماسك سماعة تلفون: طوط… طوط… طوط."),
]),
("cloud", "أحدث نظرية", "The newest suspect", [
("Which brings us to the newest suspect. And this one is good. A team led by Abel Méndez went digging through Arecibo's old recordings. And they found something. Small signals. Narrow. Right next to that same hydrogen note. They looked a lot like the Wow signal. Just a hundred times weaker. And they were coming from clouds. Huge, freezing clouds of hydrogen, drifting in the dark.",
 "نوصل لأحدث مشتبه فيه، وهذا قوي. فريق أبيل منديز نبش في تسجيلات أريسيبو القديمة ولقى إشارات صغيرة وضيقة جنب نغمة الهيدروجين، تشبه Wow بس أضعف منها بمئة مرة. وكانت جاية من سحب هيدروجين عملاقة ومتجمدة في الظلام.",
 "أرشيف مظلم بكشاف. شريط قديم يشتغل، ونبضات صغيرة. الكاميرا تطلع من الشريط إلى سحابة زرقاء ضخمة نايمة وتتنفس."),
("So here's the idea. Picture one of those clouds, out there, minding its own business. And somewhere behind it, there's a magnetar. The corpse of a giant star, and one of the most violent things in the universe. One day, it throws a tantrum. A blast of energy slams into the cloud. And for one moment, countless atoms do the same thing, at the same time. Like a stadium full of people, who all clap at once. One flash. And the cloud goes dark again.",
 "الفكرة: سحابة هادية في حالها، ووراها نجم مغناطيسي، جثة نجم عملاق ومن أعنف الأشياء في الكون. يوم من الأيام يعصّب، ودفعة طاقة تضرب السحابة، فتتصرف ذرات لا تُحصى نفس الشي بنفس اللحظة، مثل ملعب كامل يصفق صفقة وحدة. ومضة، ثم ترجع السحابة ظلام.",
 "النجم المغناطيسي شخصية صغيرة معصبة ترتجف وتحمر وتنفجر. الموجة توصل، ملايين الذرات تفتح عيونها، وقفة… صفقة وحدة، والشاشة تبيض."),
("It fits. The right note. One time only. No aliens needed. The study was published in December, 2026, and headlines said the mystery might finally be solved. But read the fine print. The signals they found were still a hundred times too weak. Nobody knows which star, or which cloud. And the team itself says there's more work to do. It's a great suspect. It's just not a confession.",
 "منطقية: نفس النغمة، مرة وحدة، وبدون كائنات فضائية. انتشرت الدراسة في ديسمبر 2026 وقالت العناوين إن اللغز يمكن انحل. بس اقرأ الخط الصغير: الإشارات أضعف بمئة مرة، وما أحد يعرف أي نجم ولا أي سحابة، والفريق نفسه يقول باقي شغل. مشتبه فيه ممتاز، بس ما اعترف.",
 "السحابة في غرفة التحقيق تملا الغرفة كلها ضباب. المحقق يقدم لها ورقة الاعتراف، السحابة تطالع القلم… وما عندها يدين."),
]),
("end", "النهاية المفتوحة", "Six", [
("So let's put it all back on the table. It was real. It was loud. It drifted by like a star, on the one station nobody is allowed to use. And in almost fifty years, it has never come back.",
 "نرجّع كل شي على الطاولة. كانت حقيقية، وقوية، ومرت مثل نجمة، على المحطة الممنوعة. وفي حوالي خمسين سنة ما رجعت أبداً.",
 "طاولة عليها كل أدلة الفيديو، والضوء يطفي عن المشتبه فيهم واحد واحد. تبقى الورقة لحالها."),
("Maybe it was a cloud, lighting up once, for no one. Just the universe, clearing its throat. Or maybe somebody, very far away, said something once. And waited. And heard nothing back. Because the only one listening... was a printer.",
 "يمكن كانت سحابة ولعت مرة وما شافها أحد. مجرد الكون يتنحنح. أو يمكن أحد بعيد جداً قال شي مرة، وانتظر، وما سمع رد… لأن الوحيد اللي كان يسمع هو طابعة.",
 "الشاشة نصين: سحابة تطفي بهدوء، والكائن الفضائي جالس لحاله على كوكب صغير جنب جهاز إرسال، ينتظر. ملامحه حزينة."),
("And here's what keeps people up at night. Nobody listens to that spot all the time. We check for a few hours. We come back years later. If it calls once a century, we could miss it. Every. Single. Time.",
 "واللي يطيّر النوم: ما أحد يسمع هالمكان طول الوقت. نشيك كم ساعة ونرجع بعد سنين. لو كانت تنادي مرة كل مئة سنة، ممكن تفوتنا كل مرة.",
 "تايم لابس: السما تدور، صحن يلتفت بعيد، وراه ومضة صغيرة تطلع وتختفي وما أحد يشوفها."),
("And tonight, somewhere on Earth, another telescope is looking up. Another computer is writing down numbers. Blank. One. Blank. Two. One. Six...",
 "والليلة، في مكان ما على الأرض، تلسكوب ثاني يطالع السما، وكمبيوتر ثاني يكتب أرقام. فراغ. واحد. فراغ. اثنين. واحد. ستة…",
 "نفس الغرفة من أول لقطة بس حديثة. الأرقام تطلع بهدوء. مع «ستة» الكاميرا تقرب فجأة… قطع على أسود، وصوت طابعة تكتب حرف واحد."),
]),
]
RATE, GAP = 3.12, 0.55
t = 0.0; rows = []; words = 0
for sid, ar, en, parts in S:
    st = t
    for e, a, v in parts: n = len(e.split()); words += n; t += n / RATE + GAP
    rows.append((sid, ar, en, parts, st, t)); t += 0.9
mm = lambda s: f"{int(s // 60)}:{int(s % 60):02d}"
open("narration.txt", "w").write("\n\n".join(e for _, _, _, P in S for e, _, _ in P) + "\n")
FACT = [
("15 أغسطس 1977، تلسكوب Big Ear، 72 ثانية، 6EQUJ5، أقوى من الخلفية 30 مرة", "Wikipedia", "https://en.wikipedia.org/wiki/Wow!_signal"),
("إيمان فقد وظيفته بعد قطع التمويل سنة 1972 ورجع متطوع", "National Geographic", "https://www.nationalgeographic.com/science/article/wow-radio-signal-aliens-mystery"),
("أكبر من 3 ملاعب، وبناه الطلاب بأجر 1.40 دولار بالساعة", "Big Ear", "https://www.bigear.org/endroad.htm"),
("الإشارة في بوق واحد، والفرق حوالي 3 دقايق", "Arecibo Wow! I", "https://arxiv.org/pdf/2408.08513"),
("كلام إيمان: «دورنا عليها خمسين مرة»، ونظرية الخردة ثم تراجعه عنها", "Wikipedia", "https://en.wikipedia.org/wiki/Wow!_signal"),
("روبرت غراي وبحث الـ VLA في 1995 و1996", "Planetary Society", "https://www.planetary.org/articles/3346"),
("بحث 2022 على نجمة تشبه الشمس بدون نتيجة", "Astronomy", "https://www.astronomy.com/science/sun-like-star-ruled-out-as-source-of-mysterious-wow-signal/"),
("نظرية المذنّب 2017 والاعتراض عليها", "Astronomy Now", "https://astronomynow.com/2017/06/11/comet-claim-for-mysterious-wow-signal-sparks-controversy/"),
("بيع الأرض وهدم التلسكوب سنة 1998 وتوسعة ملعب القولف", "Ohio State Radio Observatory", "https://en.wikipedia.org/wiki/Ohio_State_University_Radio_Observatory"),
("رد 2012 بالتغريدات من أريسيبو", "NPR", "https://www.npr.org/sections/thetwo-way/2012/08/15/158827877/will-e-t-hear-us-reply-to-wow-signal-gets-beamed-into-space-today"),
("انهيار أريسيبو في 1 ديسمبر 2020", "NPR", "https://www.npr.org/2020/12/01/940767001/arecibo-observatory-telescope-collapses-ending-an-era-of-world-class-research"),
("نظرية سحابة الهيدروجين، منشورة في ديسمبر 2026", "Astrophysical Journal", "https://iopscience.iop.org/article/10.3847/1538-4357/ae8d24"),
("المحطة 1420 محمية من البث", "National Academies", "https://sites.nationalacademies.org/cs/groups/bpasite/documents/webpage/bpa_048821.pdf"),
("إطلاق فويجر 2 في 20 أغسطس 1977", "NASA JPL", "https://www.jpl.nasa.gov/news/45-years-ago-voyager-2-begins-its-epic-journey-to-the-outer-planets-and-beyond/"),
]
md = ["# السكربت: The 72-Second Signal No One Can Explain", "", f"النسخة 1. {words} كلمة، حوالي {mm(t)} دقيقة. الملف يتولد من `script.py`.", ""]
for sid, ar, en, P, a, b in rows:
    md += [f"## {mm(a)} {ar}", ""]
    for e, m, v in P: md += [e, "", f"> {m}", "", f"**الشاشة:** {v}", ""]
md += ["## المصادر", ""] + [f"- {a}: [{b}]({c})" for a, b, c in FACT] + [""]
open("SCRIPT.md", "w").write("\n".join(md))
H = html.escape
nav = "".join(f'<a href="#{sid}">{H(ar)}</a>' for sid, ar, *_ in rows)
body = "".join(f'<section id="{sid}"><header><b dir="ltr">{mm(a)}</b><h2>{H(ar)}</h2></header>' + "".join(f'<article><p class="en" lang="en" dir="ltr">{H(e)}</p><div><p>{H(m)}</p><p class="v"><strong>على الشاشة:</strong> {H(v)}</p></div></article>' for e, m, v in P) + "</section>" for sid, ar, en, P, a, b in rows)
facts = "".join(f'<li>{H(a)} <a href="{c}">{H(b)}</a></li>' for a, b, c in FACT)
open("page.html", "w").write(f'''<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>سكربت إشارة Wow!</title>
<meta name="claude:search" content="Arabic review page for a ten minute animated YouTube script about the 1977 Wow! signal. Shows the English narration beside its Arabic meaning and what appears on screen, chapter by chapter with times, and the list of sources. Styled as green-striped computer printout paper with red pen marks.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=IBM+Plex+Mono:wght@500&family=IBM+Plex+Sans+Arabic:wght@400;600;700&family=IBM+Plex+Sans:wght@500&display=swap">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#fbfaf2,#0f1a14);--bar:light-dark(#dcecd6,#17281e);--ink:light-dark(#1c2a22,#e8f0e2);--soft:light-dark(#46594d,#a9bdae);--red:light-dark(#c8201e,#ff6a5e)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
html{{scroll-padding-top:72px;scroll-behavior:smooth}}
body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.8 "IBM Plex Sans Arabic",system-ui,sans-serif;overflow-x:clip}}
.top{{background:repeating-linear-gradient(var(--bar) 0 46px,var(--bg) 46px 92px);padding:clamp(26px,5vw,60px) clamp(18px,6vw,80px)}}
.top>div{{max-width:1160px;margin:auto;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:32px;align-items:center}}
h1{{font-size:clamp(32px,5vw,50px);line-height:1.2;margin:0 0 12px;font-weight:700}}
.top p{{margin:0;max-width:34em}}
svg{{width:clamp(210px,27vw,330px);height:auto;direction:ltr}}
nav{{position:sticky;top:0;z-index:2;display:flex;gap:4px;overflow-x:auto;background:var(--ink);padding:0 clamp(12px,5vw,70px)}}
nav a{{flex:none;color:var(--bg);text-decoration:none;padding:12px 12px;font-size:15px}}nav a:focus-visible,li a:focus-visible{{outline:3px solid var(--red);outline-offset:-3px}}
section{{padding:34px clamp(18px,6vw,80px) 14px}}section:nth-of-type(even){{background:var(--bar)}}
section>*{{max-width:1160px;margin-inline:auto}}
header{{display:flex;gap:16px;align-items:baseline}}header b{{font:500 20px "IBM Plex Mono",monospace;color:var(--red)}}
h2{{font-size:clamp(25px,3.2vw,34px);line-height:1.3;margin:0 0 10px}}
article{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px 44px;padding:18px 0}}
article p{{margin:0 0 10px}}.en{{font:500 18px/1.7 "IBM Plex Sans",system-ui,sans-serif;text-align:left}}.v{{color:var(--soft);font-size:16px}}.v strong{{color:var(--red);font-weight:600}}
ul{{padding-inline-start:20px;columns:2;column-gap:44px}}li{{break-inside:avoid;margin-bottom:8px;font-size:16px}}li a{{color:var(--red)}}
@media(max-width:760px){{.top>div,article{{grid-template-columns:minmax(0,1fr)}}ul{{columns:1}}}}
@media(prefers-reduced-motion:reduce){{html{{scroll-behavior:auto}}}}
</style></head><body>
<div class="top"><div><div><h1>الإشارة اللي مدتها 72 ثانية</h1><p>سكربت الفيديو كامل، النسخة الأولى. المدة المتوقعة {mm(t)} دقيقة. النص الإنجليزي هو اللي ينقال، وجنبه معناه ووش يطلع على الشاشة.</p></div>
<svg viewBox="0 0 362 330" role="img" aria-label="ورقة الطابعة وعليها 6EQUJ5 محوطة بالأحمر"><g font-family="IBM Plex Mono,monospace" font-size="30" fill="currentColor" text-anchor="middle">{"".join(f'<text x="{40 + c * 42}" y="{36 + r * 46}" opacity="{1 if c == 2 else .45}">{ch}</text>' for r, row in enumerate(["1 6 2", " 1E  1", "1 Q 1", "  U1 ", "2 J  1", " 15 1 ", "1  1 2"]) for c, ch in enumerate((["1", "", "6", "", "2"], ["", "1", "E", "", "1"], ["1", "", "Q", "1", ""], ["", "", "U", "", "1"], ["2", "", "J", "", ""], ["", "1", "5", "1", ""], ["1", "", "", "", "2"])[r]) if ch)}</g><path d="M124 8c-34 4-38 60-37 130 1 78 8 142 40 140 30-2 36-66 34-142C159 62 152 4 118 10" fill="none" stroke="var(--red)" stroke-width="5" stroke-linecap="round"/><text x="188" y="200" font-family="Caveat,cursive" font-weight="700" font-size="74" fill="var(--red)" transform="rotate(-8 188 200)">Wow!</text></svg></div></div>
<nav aria-label="الفصول">{nav}<a href="#src">المصادر</a></nav>
{body}
<section id="src"><h2>المصادر</h2><p>أغلب المصادر اعتمدت فيها على ملخصات البحث، لأن مواقعها محجوبة عن جهاز الشغل.</p><ul>{facts}</ul></section>
</body></html>''')
print(words, "words", mm(t)); [print(mm(r[4]), r[1], round(r[5] - r[4])) for r in rows]

# Episode 2 script: one source for the narration text, the review page and the shot plan. python3 script.py
import html, re, textwrap
S = [
("open", "البداية", "Seventy-two seconds", [
("August fifteenth, 1977. Ohio. It is night, and a machine is listening to the sky. No one is in the room. For seventy-two seconds, something rises out of the silence. It grows stronger. It peaks. And then it fades, back into the dark. The machine records it, as six characters on a sheet of paper. And it keeps listening. The signal never comes back.",
 "15 أغسطس 1977، أوهايو. ليل، وآلة تستمع للسما، وما فيه أحد في الغرفة. لمدة 72 ثانية يطلع شي من الصمت، يقوى، يوصل قمته، ثم يتلاشى في الظلام. تسجله الآلة ستة رموز على ورقة وتكمل الاستماع. والإشارة ما ترجع أبداً.",
 "غرفة مظلمة إلا من ضوء الآلة. الورق يتحرك ببطء. الكاميرا تقترب من الرموز وهي تنطبع. بعد الأخير صمت كامل."),
("In almost fifty years, some of the most powerful telescopes on Earth have been turned toward that same patch of sky. They have heard nothing. The telescope that found it no longer exists. And the question it left behind is still open. What was there, for those seventy-two seconds?",
 "خلال حوالي خمسين سنة توجهت أقوى التلسكوبات لنفس البقعة وما سمعت شي. التلسكوب اللي لقاها ما عاد موجود، والسؤال اللي تركه لسا مفتوح: وش كان هناك في الـ72 ثانية؟",
 "صحون ضخمة تلتفت بالليل. حقل فاضي في الضباب. الورقة، ودائرة حمراء ترتسم حول الرموز، ثم العنوان."),
]),
("ear", "التلسكوب والرجل", "Big Ear", [
("The telescope was called Big Ear. It stood in the open fields of Ohio, larger than three football fields. It had no dome, and no lens. Only two walls of metal, facing each other across a floor of aluminum. Students built it by hand, over seven years. And it was made to hear what no human being can.",
 "اسم التلسكوب «الأذن الكبيرة». وسط حقول أوهايو المفتوحة، أكبر من ثلاثة ملاعب كرة قدم أمريكية. بدون قبة ولا عدسة، بس جدارين معدن متقابلين بينهم أرضية ألمنيوم. بناه الطلاب بأيديهم في سبع سنين، عشان يسمع اللي ما يقدر يسمعه إنسان.",
 "فجر وضباب. الكاميرا تطير ببطء بين الجدارين العملاقين. ظلال طلاب يركبون الألواح، والسنين تمر عليهم."),
("In 1972, its funding was cut. An astronomer named Jerry Ehman lost his position. But the telescope still worked. So the people who remained gave it another task. They would listen for a signal from someone else. It would become the longest search of its kind in history. And Jerry Ehman came back to it, as a volunteer.",
 "سنة 1972 انقطع التمويل، وفقد الفلكي جيري إيمان وظيفته. لكن التلسكوب لسا يشتغل، فأعطوه الباقين مهمة ثانية: يستمعون لإشارة من أحد غيرنا. صار أطول بحث من نوعه في التاريخ، ورجع له إيمان متطوع.",
 "مكاتب تنطفي أنوارها وحدة وحدة. رجال يمشي في ممر طويل، يوقف، ويرجع. لمبة مكتب وحدة تنور."),
("The work was slow, and silent. Every few days, the printouts arrived. Thousands of numbers, each one a measurement of the sky. And almost all of them said the same thing. Nothing. Nothing. Nothing.",
 "الشغل بطيء وصامت. كل كم يوم توصل الأوراق، آلاف الأرقام، كل رقم قياس للسما. وكلها تقريباً تقول نفس الشي: لا شي. لا شي. لا شي.",
 "أوراق تنقلب تحت ضوء خافت. الليل والنهار يتبدلون من الشباك. وجهه هادي ومتعب."),
("Then, a few days after the fifteenth of August, he reached a page unlike the others. In one narrow column, six characters. He circled them in red. And in the margin, he wrote a single word. Wow.",
 "ثم بعد 15 أغسطس بكم يوم، وصل لصفحة ما تشبه غيرها. في عمود ضيق، ستة رموز. حوّطها بالأحمر، وكتب في الهامش كلمة وحدة: Wow.",
 "يده توقف. عيونه تتوسع ببطء. رأس القلم الأحمر من قريب جداً على الورق. الموسيقى تنقطع."),
]),
("code", "معنى الرموز", "Six characters", [
("Six. E. Q. U. J. Five. For decades, people have tried to read it as a message. It is not a message. It is a measurement.",
 "6، E، Q، U، J، 5. لعقود حاول الناس يقرونها كرسالة. هي مو رسالة، هي قياس.",
 "الرموز تطفو في الظلام، حرف حرف، بإضاءة باردة."),
("Every twelve seconds, the computer weighed the sky against the silence behind it, and printed one character. A blank meant silence. A low number meant almost nothing. And beyond nine, it used letters. The further into the alphabet, the stronger the signal. Almost every mark on those pages was a blank, a one, or a two.",
 "كل 12 ثانية يقارن الكمبيوتر السما بالصمت اللي وراها ويطبع رمز. الفراغ يعني صمت، والرقم الصغير يعني تقريباً لا شي، وبعد التسعة يستخدم الحروف: كل ما تقدم الحرف زادت القوة. وأغلب الأوراق فراغ أو واحد أو اثنين.",
 "بحر من الأرقام الباهتة يمتد للأفق. الكاميرا تمشي فوقه ببطء، وبعيد عمود واحد يضيء."),
("Read that way, the column becomes a shape. Six. Fourteen. Twenty-six. Thirty. Nineteen. Five. A slow rise. A peak, thirty times stronger than the background of space. And a slow fall. No one there had ever seen anything so strong.",
 "بهالقراءة يصير العمود شكل: 6، 14، 26، 30، 19، 5. صعود بطيء، ثم قمة أقوى من خلفية الفضاء بثلاثين مرة، ثم نزول بطيء. ما أحد منهم شاف شي بهالقوة.",
 "ستة أبراج ضوء تطلع من بحر الأرقام مع كل رقم، والبرج الرابع يوصل للنجوم. ثم تنطفي بالترتيب."),
("And it lasted for seventy-two seconds. That number is the reason this signal is still taken seriously.",
 "واستمرت 72 ثانية. هالرقم هو السبب اللي يخلي العلماء ياخذونها بجدية لليوم.",
 "عقرب ثواني من قريب جداً. دقاته تصير نبض. الظلام يسكر حوله."),
]),
("finger", "بصمة النجوم", "The shape of a star", [
("Big Ear could not follow the stars. It stayed still, and let the turning Earth carry the sky past it. Any single point in the sky would cross its view in seventy-two seconds. Rising for thirty-six. Falling for thirty-six.",
 "الأذن الكبيرة ما تقدر تلاحق النجوم. تبقى ثابتة وتخلي دوران الأرض يمرر السما قدامها. أي نقطة في السما تعبر مجالها في 72 ثانية: تصعد 36 وتنزل 36.",
 "الأرض من الفضاء تدور ببطء. شعاع رفيع يطلع من أوهايو ويمسح النجوم. نجمة تدخل الشعاع، تسطع، ثم تخفت."),
("A signal from the ground would not behave that way. Neither would an aircraft. Something fixed among the stars would. And when the recorded curve was laid over the one that theory predicted, they matched, almost perfectly.",
 "إشارة من الأرض ما تتصرف كذا، ولا الطيارة. لكن شي ثابت بين النجوم يتصرف كذا. ولما حطوا المنحنى المسجل فوق المنحنى المتوقع، تطابقوا تقريباً.",
 "منحنيين من ضوء يقتربون من بعض في الظلام وينطبقون. نغمتين تصير نغمة وحدة."),
("Then, there was the frequency. The signal appeared in one narrow channel, close to fourteen hundred and twenty megahertz. The natural frequency of hydrogen, the most abundant element in the universe. In 1959, two physicists proposed that if another civilization ever wished to be found, this is where it might call. Because anyone, anywhere, who studies the stars, would know that number.",
 "ثم التردد. طلعت في قناة ضيقة وحدة قرب 1420 ميقاهرتز، تردد الهيدروجين، أكثر عنصر في الكون. سنة 1959 اقترح عالمين إن لو حضارة ثانية تبي أحد يلقاها، ممكن تنادي من هنا، لأن أي أحد في أي مكان يدرس النجوم بيعرف هالرقم.",
 "ذرة هيدروجين وحدة تنبض. الكاميرا تبتعد: ملايين الذرات، ثم سحابة، ثم المجرة كاملة تنبض بنفس الإيقاع."),
("And on Earth, that frequency is protected. No one is permitted to transmit there. It is kept silent, so that we can listen. But on that night, it was not silent.",
 "وعلى الأرض هالتردد محمي. ما يُسمح لأحد يبث عليه، يبقى صامت عشان نقدر نسمع. لكن هذيك الليلة، ما كان صامت.",
 "خريطة الأرض مليانة إشارات تلمع، وفيها خط واحد أسود تماماً. ثم في وسط السواد… ومضة."),
]),
("horn", "الثلاث دقايق", "The second ear", [
("But something was wrong. Big Ear had two receivers, side by side. Every point in the sky passed through the first. And then, about three minutes later, through the second. Anything out there should have been heard twice.",
 "لكن فيه شي غلط. التلسكوب له مستقبلين جنب بعض. أي نقطة في السما تمر على الأول، ثم بعد حوالي 3 دقايق على الثاني. يعني أي شي هناك لازم ينسمع مرتين.",
 "المستقبلين المعدنيين تحت ضوء القمر، مثل عينين. النجمة تعبر الأول ويضيء. الكاميرا تنتقل للثاني وتنتظر."),
("Ehman searched for the second signal. It was not there. One receiver had heard it. The other heard nothing. Somewhere in those three minutes, something had either begun... or ended. And the computer had not recorded which of the two had heard it.",
 "دوّر إيمان على الإشارة الثانية وما لقاها. واحد سمع، والثاني ما سمع شي. في مكان ما من الثلاث دقايق، شي بدأ أو شي انتهى. والكمبيوتر ما سجل أي واحد منهم سمع.",
 "إصبعه ينزل على العمود الفاضي. فراغ، فراغ، فراغ. المستقبل الثاني يبقى مظلم. صمت حقيقي ثانيتين."),
("They returned to the same place in the sky. Again, and again. \"We should have seen it again,\" Ehman said, \"when we looked for it fifty times.\" They never did.",
 "رجعوا لنفس المكان في السما مرة بعد مرة. قال إيمان: «كان لازم نشوفها مرة ثانية لما دورنا عليها خمسين مرة». وما شافوها أبداً.",
 "الفصول تتغير على التلسكوب: ثلج، مطر، حر. الورق يتراكم. وجهه يكبر بهدوء."),
("Five days after the signal, a rocket left Cape Canaveral. On board was Voyager Two, and a golden record, carrying the sounds of Earth. A message, for anyone who might one day find it. In the same week, humanity sent its voice into the dark. And, perhaps, failed to recognize another.",
 "بعد خمسة أيام من الإشارة انطلق صاروخ من كيب كانافيرال، وعليه فويجر 2 وقرص ذهبي يحمل أصوات الأرض، رسالة لأي أحد ممكن يلقاها. في نفس الأسبوع أرسلت البشرية صوتها للظلام، ويمكن ما عرفت صوت ثاني.",
 "الصاروخ يشق الليل. القرص الذهبي يلمع ويبتعد. ومن الجهة الثانية موجة خافتة تمر جنبه بصمت."),
]),
("ordinary", "التفسيرات العادية", "The ordinary answers", [
("So they began with the ordinary. A satellite. But satellites cross the sky quickly, and this source had stayed still among the stars. And nothing should have been transmitting on that frequency.",
 "فبدأوا بالعادي. قمر صناعي؟ لكن الأقمار تقطع السما بسرعة، وهذا المصدر بقي ثابت بين النجوم، وما المفروض شي يبث على هالتردد.",
 "قمر صناعي يعبر قدام الكاميرا مثل ظل ثقيل ويطلع من الشعاع قبل ما يكتمل المنحنى. المنحنى ينكسر."),
("An aircraft. The same objection. No aircraft hangs among the stars for seventy-two seconds.",
 "طيارة؟ نفس الاعتراض. ما فيه طيارة تتعلق بين النجوم 72 ثانية.",
 "أضواء طيارة بعيدة تعبر فوق التلسكوب وتختفي في الغيم."),
("A reflection. A transmission from Earth, striking a fragment of debris in orbit, and returning. For a time, Ehman considered it himself. But that fragment would have to be almost perfectly still. Not drifting. Not turning. In the end, he came to doubt it.",
 "انعكاس؟ بث من الأرض ضرب قطعة حطام في المدار ورجع. إيمان نفسه فكر فيها فترة. لكن القطعة لازم تكون ثابتة تقريباً، ما تنجرف ولا تدور. وفي النهاية شك فيها.",
 "قطعة معدن تدور ببطء في ضوء الشمس، والأرض وراها. الدوران يوقف للحظة مستحيلة."),
("One by one, the ordinary answers fell away. What remained was the explanation no one could prove. Ehman never claimed it. “I can speculate, too, but there's nothing to back it up.” Because something that happens only once cannot be tested. It can only be remembered.",
 "سقطت الإجابات العادية وحدة وحدة، وبقى التفسير اللي ما يقدر أحد يثبته. إيمان ما ادعاه أبداً، وبصوته يقول: «أقدر أخمّن أنا بعد، بس ما عندي شي يثبته». لأن اللي يصير مرة وحدة ما ينختبر، ينذكر بس.",
 "إيمان واقف لحاله وسط الحقل ليلاً، صغير جداً تحت مجرة كاملة. الكاميرا تطلع للأعلى وتتركه."),
]),
("hunt", "الرجل اللي ما وقف", "The search", [
("One man could not let it rest. Robert Gray was a data analyst, not a professional astronomer. He spent decades looking for a signal that had lasted just over a minute. In 1995, and again in 1996, he was given time on the Very Large Array, in New Mexico. Twenty-seven antennas. More than a hundred times as sensitive as Big Ear. He aimed them at the same point in the sky. There was nothing there.",
 "رجال واحد ما قدر يتركها. روبرت غراي محلل بيانات، مو فلكي محترف، قضى عقود يدور إشارة مدتها دقيقة وشوي. في 1995 و1996 حصل وقت على 27 هوائي في نيومكسيكو، أدق من الأذن الكبيرة بأكثر من مئة مرة. وجهها لنفس النقطة، وما كان فيه شي.",
 "صف من 27 صحن يلتفت مع بعض في صحراء زرقاء. غراي بسماعة، وجهه على ضوء الشاشة. خط مستقيم ما يتحرك."),
("He kept searching. He died in 2021, without an answer. The following year, two more telescopes watched a star much like our Sun, in the region the signal came from. Again, silence.",
 "كمّل البحث، وتوفي سنة 2021 بدون جواب. والسنة اللي بعدها راقب تلسكوبين نجمة تشبه شمسنا في نفس الجهة. صمت مرة ثانية.",
 "الكرسي فاضي والشاشة لسا شغالة. ثم نجمة صفراء وحيدة، والكاميرا تنتظر معها."),
("In 2017, a researcher announced that the mystery was solved. It had been a comet, unknown at the time, passing through that part of the sky. The claim went around the world. But other astronomers examined it, and disagreed. A comet could not have been so bright, or so brief. And the second receiver should have heard it, too.",
 "في 2017 أعلن باحث إن اللغز انحل: مذنّب ما كان معروف وقتها مر من هناك. انتشر الخبر في العالم، لكن فلكيين ثانين فحصوه واختلفوا معه. المذنّب ما يكون بهالقوة ولا بهالقصر، والمستقبل الثاني كان لازم يسمعه.",
 "مذنّب جليدي يعبر ببطء وذيله يملا الشاشة. المنحنيين يحاولون ينطبقون… وما ينطبقون."),
("One thing might have settled it. To go back to Big Ear, and listen again, with the same instrument. That was no longer possible.",
 "شي واحد كان ممكن يحسمها: نرجع للأذن الكبيرة ونستمع مرة ثانية بنفس الجهاز. وهذا ما عاد ممكن.",
 "نفس لقطة الفجر والضباب من البداية. الضباب ينقشع، والحقل فاضي."),
]),
("lost", "اللي ضاع", "What was lost", [
("The land beneath the telescope had been sold. In 1998, Big Ear was taken apart. And the longest search for intelligent life in history ended with it. The ground was cleared, to make room for a golf course.",
 "الأرض اللي تحت التلسكوب انباعت. سنة 1998 تفكك، وانتهى معه أطول بحث عن حياة ذكية في التاريخ. وانفضت الأرض لتوسعة ملعب قولف.",
 "الجدار المعدني يميل ويطيح ببطء شديد. الغبار يغطي الشمس. ورقة أرقام تطير فوق الحطام."),
("There is nothing there now. No receiver. No walls. Only grass, and the same sky. If the signal returned tonight, to the place where it was first heard, there would be nothing left to hear it.",
 "ما فيه شي هناك الحين. لا مستقبل ولا جدران، بس عشب ونفس السما. لو رجعت الإشارة الليلة لنفس المكان اللي انسمعت فيه، ما بقى شي يسمعها.",
 "عشب يتحرك بالهوا تحت النجوم. ومضة خافتة جداً تنزل على المكان، وما يصير شي."),
]),
("reply", "الجواب", "The answer", [
("On the fifteenth of August, 2012, thirty-five years to the day, we tried to answer. From the Arecibo Observatory, in Puerto Rico, thousands of messages, written by ordinary people, were sent out toward the stars.",
 "في 15 أغسطس 2012، بعد 35 سنة باليوم، حاولنا نرد. من مرصد أريسيبو في بورتوريكو، انطلقت آلاف الرسائل كتبها ناس عاديين باتجاه النجوم.",
 "الصحن العملاق وسط الغابة بالليل. وجوه ناس يكتبون على ضوء شاشاتهم في مدن مختلفة. شعاع يطلع للسما."),
("But according to the observatory's former director, the transmitter overheated soon after it began. No one knows how much of the message was sent. Whatever escaped is still travelling. It will be, long after all of us are gone.",
 "لكن حسب مدير المرصد السابق، جهاز الإرسال سخن بعد البداية بوقت قصير، وما أحد يعرف كم انرسل من الرسالة. اللي طلع منها لسا يسافر، وبيبقى يسافر بعد ما نروح كلنا.",
 "الشعاع يرتجف وينقطع. الجزء اللي طلع يبتعد عن الأرض، والأرض تصغر لين تصير نقطة."),
("In 2020, after its cables failed, Arecibo collapsed. The telescope that heard the signal is gone. The telescope that tried to answer is gone. Only the question is left.",
 "سنة 2020 انقطعت كيابل أريسيبو وانهار. التلسكوب اللي سمع راح، واللي حاول يرد راح، وما بقى إلا السؤال.",
 "كيبل ينقطع في صمت. المنصة تهوي ببطء. ثم التلسكوبين كظلين شفافين جنب بعض ويختفون."),
]),
("cloud", "أحدث تفسير", "The cloud", [
("But Arecibo left something behind. Its recordings. A team led by Abel Méndez searched through them, and found something familiar. Narrow signals, close to the frequency of hydrogen. The same kind of signal, about a hundred times weaker. They came from clouds of cold hydrogen, drifting between the stars.",
 "لكن أريسيبو ترك وراه شي: تسجيلاته. فريق يقوده أبيل منديز فتش فيها ولقى شي مألوف: إشارات ضيقة قرب تردد الهيدروجين، من نفس النوع لكن أضعف بحوالي مئة مرة. جاية من سحب هيدروجين باردة بين النجوم.",
 "أرشيف مظلم. شاشة تشتغل. خط مستقيم… ثم نبضة صغيرة. الكاميرا تدخل النبضة وتطلع داخل سحابة زرقاء هائلة."),
("Their idea is this. Beyond one of those clouds lies a magnetar. The collapsed core of a dead star, with one of the strongest magnetic fields in the universe. Without warning, it releases a burst of energy. The burst reaches the cloud. And for a moment, its atoms no longer behave as separate atoms. They release their light together, as one. A single flash, near the frequency of hydrogen. And then, darkness.",
 "فكرتهم: ورا وحدة من هالسحب نجم مغناطيسي، نواة منهارة لنجم ميت، بمجال مغناطيسي من الأقوى في الكون. بدون إنذار يطلق دفعة طاقة توصل السحابة، وللحظة ما تتصرف ذراتها كذرات منفصلة، تطلق ضوءها مع بعض كأنها وحدة. ومضة، ثم ظلام.",
 "كرة سودا مشدودة بخطوط مغناطيسية تلتوي. تنكسر. موجة ضوء تعبر الفراغ. السحابة كاملة تضيء دفعة وحدة، ثم سواد."),
("The study was published in December of 2026. It would explain the frequency. It would explain the strength. And it would explain why the signal has never returned. It may be the best answer anyone has found. But it has not been proven. No one has identified the star, or the cloud. And the authors themselves say that more work is needed.",
 "انتشرت الدراسة في ديسمبر 2026. ممكن تفسر التردد والقوة، وليش الإشارة ما رجعت. يمكن هي أفضل جواب لقاه أحد، لكنها ما ثبتت. ما أحد حدد النجم ولا السحابة، وأصحابها نفسهم يقولون باقي شغل.",
 "المنحنى القديم والسحابة جنب بعض، يقتربون ويوقفون قبل ما يتلامسون. تبقى بينهم مسافة صغيرة مظلمة."),
]),
("end", "النهاية المفتوحة", "Six", [
("So this is what we know. On one night in 1977, something was there. It was strong. It was narrow. It crossed the sky the way a star would, on a frequency that should have been silent. And it has not been heard since.",
 "هذا اللي نعرفه: في ليلة من 1977، كان فيه شي هناك. قوي، وضيق، وعبر السما مثل ما تعبر النجمة، على تردد كان لازم يكون صامت. وما انسمع بعدها.",
 "الورقة الأصلية تحت ضوء واحد، والكاميرا تدور حولها ببطء شديد."),
("Perhaps it was a cloud, lit once by a dead star, and never meant for anyone. Or perhaps it was meant to be heard. And it came only once, on a night when the only one listening... was a machine.",
 "يمكن كانت سحابة أضاءها نجم ميت مرة وحدة، وما كانت موجهة لأحد. أو يمكن كان المقصود إنها تنسمع، وجت مرة وحدة، في ليلة ما كان يستمع فيها إلا آلة.",
 "السحابة تنطفي. ثم أفق كوكب بعيد، وضوء صغير ثابت عليه. ما نشوف مين هناك. الضوء ينطفي."),
("No telescope watches that place without pause. We look for a few hours. We return years later. If it calls once in a century, we could miss it every time. And never know.",
 "ما فيه تلسكوب يراقب هالمكان بدون توقف. ننظر كم ساعة ونرجع بعد سنين. لو كانت تنادي مرة كل قرن، ممكن تفوتنا كل مرة وما ندري.",
 "السما تدور بسرعة فوق صحن يلتفت بعيد. وراه ومضة تطلع وتنطفي بصمت."),
("Tonight, somewhere on Earth, another telescope is listening. Another machine is recording the sky. Silence. One. Silence. Two. One... Six.",
 "الليلة، في مكان ما على الأرض، تلسكوب ثاني يستمع، وآلة ثانية تسجل السما. صمت. واحد. صمت. اثنين. واحد… ستة.",
 "غرفة مظلمة تشبه أول لقطة، وما فيها أحد. الأرقام تطلع ببطء. مع «ستة» قطع على أسود، وصوت حرف واحد ينطبع."),
]),
]
RATE, GAP = 2.72, 0.95
t = 0.0; rows = []; words = 0
for sid, ar, en, parts in S:
    st = t
    for e, a, v in parts: n = len(e.split()); words += n; t += n / RATE + GAP
    rows.append((sid, ar, en, parts, st, t)); t += 1.6
mm = lambda s: f"{int(s // 60)}:{int(s % 60):02d}"
open("narration.txt", "w").write("\n\n".join(e for _, _, _, P in S for e, _, _ in P) + "\n")
FACT = [
("15 أغسطس 1977، تلسكوب Big Ear، 72 ثانية، 6EQUJ5، أقوى من الخلفية 30 مرة", "Wikipedia", "https://en.wikipedia.org/wiki/Wow!_signal"),
("إيمان فقد وظيفته بعد قطع التمويل سنة 1972 ورجع متطوع", "National Geographic", "https://www.nationalgeographic.com/science/article/wow-radio-signal-aliens-mystery"),
("أكبر من 3 ملاعب، وبناه الطلاب بين 1956 و1963", "Big Ear", "https://www.bigear.org/endroad.htm"),
("الإشارة في بوق واحد، والفرق حوالي 3 دقايق", "Arecibo Wow! I", "https://arxiv.org/pdf/2408.08513"),
("كلام إيمان: «دورنا عليها خمسين مرة»، ونظرية الخردة ثم تراجعه عنها", "Wikipedia", "https://en.wikipedia.org/wiki/Wow!_signal"),
("روبرت غراي (1948 إلى 2021) وبحث الـ VLA في 1995 و1996", "Planetary Society", "https://www.planetary.org/articles/3346"),
("بحث 2022 على نجمة تشبه الشمس بدون نتيجة", "Astronomy", "https://www.astronomy.com/science/sun-like-star-ruled-out-as-source-of-mysterious-wow-signal/"),
("نظرية المذنّب 2017 والاعتراض عليها", "Astronomy Now", "https://astronomynow.com/2017/06/11/comet-claim-for-mysterious-wow-signal-sparks-controversy/"),
("بيع الأرض وهدم التلسكوب سنة 1998 وتوسعة ملعب القولف", "Ohio State Radio Observatory", "https://en.wikipedia.org/wiki/Ohio_State_University_Radio_Observatory"),
("رد 15 أغسطس 2012 من أريسيبو، وتعطل جهاز الإرسال حسب المدير السابق روبرت كير", "NPR", "https://www.npr.org/sections/thetwo-way/2012/08/15/158827877/will-e-t-hear-us-reply-to-wow-signal-gets-beamed-into-space-today"),
("انهيار أريسيبو في 1 ديسمبر 2020", "NPR", "https://www.npr.org/2020/12/01/940767001/arecibo-observatory-telescope-collapses-ending-an-era-of-world-class-research"),
("نظرية سحابة الهيدروجين، منشورة في ديسمبر 2026", "Astrophysical Journal", "https://iopscience.iop.org/article/10.3847/1538-4357/ae8d24"),
("المحطة 1420 محمية من البث", "National Academies", "https://sites.nationalacademies.org/cs/groups/bpasite/documents/webpage/bpa_048821.pdf"),
("إطلاق فويجر 2 في 20 أغسطس 1977", "NASA JPL", "https://www.jpl.nasa.gov/news/45-years-ago-voyager-2-begins-its-epic-journey-to-the-outer-planets-and-beyond/"),
]
md = ["# السكربت: The 72-Second Signal No One Can Explain", "", f"النسخة 2، جدية وغامضة بدون أي كوميديا. {words} كلمة، حوالي {mm(t)} دقيقة. الملف يتولد من `script.py`.", ""]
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
<div class="top"><div><div><h1>الإشارة اللي مدتها 72 ثانية</h1><p>سكربت الفيديو كامل، النسخة الثانية: جدي وغامض. المدة المتوقعة {mm(t)} دقيقة. النص الإنجليزي هو اللي ينقال، وجنبه معناه ووش يطلع على الشاشة.</p></div>
<svg viewBox="0 0 362 330" role="img" aria-label="ورقة الطابعة وعليها 6EQUJ5 محوطة بالأحمر"><g font-family="IBM Plex Mono,monospace" font-size="30" fill="currentColor" text-anchor="middle">{"".join(f'<text x="{40 + c * 42}" y="{36 + r * 46}" opacity="{1 if c == 2 else .45}">{ch}</text>' for r, row in enumerate(["1 6 2", " 1E  1", "1 Q 1", "  U1 ", "2 J  1", " 15 1 ", "1  1 2"]) for c, ch in enumerate((["1", "", "6", "", "2"], ["", "1", "E", "", "1"], ["1", "", "Q", "1", ""], ["", "", "U", "", "1"], ["2", "", "J", "", ""], ["", "1", "5", "1", ""], ["1", "", "", "", "2"])[r]) if ch)}</g><path d="M124 8c-34 4-38 60-37 130 1 78 8 142 40 140 30-2 36-66 34-142C159 62 152 4 118 10" fill="none" stroke="var(--red)" stroke-width="5" stroke-linecap="round"/><text x="188" y="200" font-family="Caveat,cursive" font-weight="700" font-size="74" fill="var(--red)" transform="rotate(-8 188 200)">Wow!</text></svg></div></div>
<nav aria-label="الفصول">{nav}<a href="#src">المصادر</a></nav>
{body}
<section id="src"><h2>المصادر</h2><p>أغلب المصادر اعتمدت فيها على ملخصات البحث، لأن مواقعها محجوبة عن جهاز الشغل.</p><ul>{facts}</ul></section>
</body></html>''')
print(words, "words", mm(t)); [print(mm(r[4]), r[1], round(r[5] - r[4])) for r in rows]

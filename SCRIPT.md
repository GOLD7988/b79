# الفيديو 1: الطيارة اللي خلص وقودها في السما

**العنوان:** طيارة خلص وقودها… ونزلت على حلبة سباق!
**المدة:** 70 ثانية

## السكربت (النسخة 2، تعليق إنجليزي)

A passenger jet ran out of fuel, almost eight miles up, because of a math mistake.

It's nineteen eighty-three, and sixty-nine people are flying over Canada when an alarm goes off. Then another. Then both engines go quiet, and most of the screens go black.

How? The plane measures its fuel in kilograms. But everyone did the math in pounds. So they took off with about half of what they needed.

The nearest big airport is too far. But the copilot remembers an old air force base, where he used to serve.

What he doesn't know? That runway is now a race track. And today, is race day.

With no engines, the jet comes in almost silent. And right in its path, two kids are riding their bikes.

Even worse, the plane is way too high, and there's no second try.

But the captain has a hobby. On weekends, he flies gliders. Planes with no engine.

So he does something you almost never see in an airliner. He tips it sideways, and turns the whole plane into a brake.

At the last second, he levels out, slams onto the runway, two tires blow, the nose hits the ground...

And it stops.

All sixty-nine people survive. So do the kids.

Sixty-nine lives, almost lost to a math problem, and saved by a hobby.

## الحقائق والمصادر

| الحقيقة | المصدر |
|---|---|
| 23 يوليو 1983، 69 شخص، بدون وفيات ولا إصابات خطيرة | Wikipedia: Gimli Glider |
| معامل الباوند 1.77 بدل 0.8 كجم/لتر، فصار الوقود نص المطلوب تقريباً | Admiral Cloudberg |
| مساعد الطيار خدم في قاعدة جيملي وما كان يدري إنها صارت حلبة | Wikipedia، AOPA |
| ولدين على دراجات على بعد حوالي 300 متر من نقطة النزول | Wikipedia |
| الانزلاق الجانبي، انفجار كفرين، انهيار العجلة الأمامية | Wikipedia |

- https://en.wikipedia.org/wiki/Gimli_Glider
- https://admiralcloudberg.medium.com/a-mathematical-miracle-the-story-of-air-canada-flight-143-or-the-gimli-glider-9e99545d9b3d
- https://www.aopa.org/news-and-media/all-news/2000/july/pilot/the-gimli-glider

الحقائق مأخوذة من نتائج البحث، والصفحات نفسها ما انفتحت من هنا. انطفاء أغلب الشاشات مؤكد من البحث. الشرار، ورجال الشواء، والكرتات القريبة، وعامل الوقود: إضافات رسومية وليست حقائق مذكورة في التعليق.

## الستايل (النسخة 2)

- شخصيات بهيكل مفاصل ثلاثي الأبعاد (`src/film/rig.ts`)، تنرسم 2D بالحبر كل فريم من أي زاوية.
- رؤوس دائرية فاتحة، أطراف خطوط، قبعات وأوشحة ملونة تميّز كل شخصية.
- عالم 3D بخامات مرسومة وحدود حبر، وسما من الأزرق إلى غروب وردي (`src/film/world.ts`).
- 60 فريم بالثانية، والكاميرا تتحرك بمنحنيات ناعمة بدون قطع داخل المشهد (`src/film/film.ts`).
- الرندر: من الايباد عن طريق صفحة الاستوديو (`src/page`)، أو من السحابة (`scripts/frames.mjs`).

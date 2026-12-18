# كيفية جلب البيانات

لا يلزمك كتابة كل شيء. تأخذك صفحة **Bring in data** في المشروع إلى شاشة الاستيراد المناسبة للملف أو الجدول الذي لديك بالفعل. و**يفحص كل استيراد كل صف قبل حفظ أي شيء**، فلا يُحمَّل ملف سيئ تحميلًا ناقصًا أبدًا.

افتح **Projects ← مشروعك ← Data ← Import** (تُسمى الصفحة **Bring in data**).

## الخيار أ: دع DonorDesk يوجّهك إلى الاستيراد الصحيح

إذا لم تكن متأكدًا أي استيراد يناسب ملفك:

1. تحت **Not sure which one? Show us the top of your file** انقر **Open a CSV or text file**، أو الصق الصفوف القليلة الأولى في **Or paste the first few rows**.
2. يقرأ DonorDesk عناوين الأعمدة في السطر الأول فقط ويقترح الاستيراد المطابق. ولا يخمّن من لا شيء أبدًا.
3. انقر الاقتراح للذهاب إلى تلك الشاشة.

## الخيار ب: اختر ما تجلبه

تحت **Or choose what you are bringing in** انقر البطاقة المطابقة:

| البطاقة | ما هي | إلى أين تأخذك |
|---|---|---|
| **Indicator values** | أرقام كل مؤشر وفترة، من ورقة أو نسخة من جدول Data Center | علامة **Data** في المشروع (**Import / export** في Data Center) |
| **Indicator definitions** | المؤشرات نفسها: الرمز والاسم وخط الأساس والمستهدف والوحدة | **Plan ← Results framework ← indicator import** |
| **Logframe structure** | الأهداف والنتائج والمخرجات والأنشطة كشجرة | **Plan ← Results framework ← import** |
| **Completed activities** | عمل أُنجز: التاريخ والمكان والمشاركون وما حدث | **Plan ← Work plan ← Completed activities ← import** |
| **Planned activities (work plan)** | عمل مخطط بتواريخ بدء وانتهاء ومن يقوده | **Plan ← Work plan ← Import a sheet** |
| **Evidence files** | ملفات أو روابط تثبت ما أُنجز | **Evidence ← Import** |
| **Records for a collection form** | صفوف مملوءة مقابل أسئلة نموذج | صفحة **Data ← Forms** في المشروع |
| **Finance entries** | النفقات والأموال المستلمة | قسم الاستيراد في علامة **Finance** |
| **Places** | قائمة أماكن المؤسسة، بأصولها ومواقعها المثبَّتة | **Where we work ← Manage places** |

## ما يفعله كل استيراد

1. **اختر ملفًا، أو الصق** الصفوف. يعرض كل استيراد قالبًا للتنزيل، بعناوين الأعمدة الصحيحة.
2. **يفحص** DonorDesk **كل صف** ويعرض ما فهمه.
3. **يمنع أي صف فيه مشكلة الاستيراد كله** ويسمّي الصف. ولا يُحفظ شيء. وفي أوراق السجلات تحصل على ورقتك أنت مع الصفوف المراد إصلاحها فقط وعمود **Problems**.
4. أصلح المشكلات وافحص مجددًا.
5. عندما يكون الفحص نظيفًا، **أكّد**. تصل القيم كـ**مسودات** وتمر بالمراجعة.

من الجيد معرفته:
- **الخلية الفارغة لا تمحو أبدًا** قيمة محفوظة بالفعل.
- تكرار الاستيراد نفسه لا يُنشئ نسخًا مكررة: تُتخطى الصفوف الموجودة بالفعل.
- لا تُستبدل القيم الموثَّقة أبدًا.

## أدلة خطوة بخطوة لكل استيراد

- قيم المؤشرات: [كيفية استخدام Data Center](/support/how-to/use-the-data-center) و[كيفية الاستيراد من Google Sheets](/support/how-to/import-from-google-sheets)
- المؤشرات والإطار المنطقي: [كيفية بناء إطار منطقي](/support/how-to/build-logframe)
- الأنشطة المخططة: [كيفية استيراد خطتك](/support/how-to/import-your-plan)
- الأنشطة المنجَزة: [كيفية تسجيل الأنشطة](/support/how-to/log-activities)
- الأدلة: [كيفية رفع الأدلة](/support/how-to/upload-evidence)
- المالية: [كيفية تتبع الأموال في علامة Finance](/support/how-to/use-the-finance-tab)
- نماذج الجمع: [كيفية جمع الإجابات بنموذج](/support/how-to/collect-answers-with-a-form)
- الأماكن: [كيفية تثبيت مكان على الخريطة](/support/how-to/pin-a-place-on-the-map)

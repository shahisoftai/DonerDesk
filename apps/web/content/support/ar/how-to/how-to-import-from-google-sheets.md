# كيفية استيراد بيانات المؤشرات من Google Sheets

إذا كنت تتتبع بيانات المؤشرات في Google Sheets، فيمكنك استيرادها إلى فترة تقرير بدلًا من إعادة كتابتها.

## قبل أن تبدأ

- حساب **Google الخاص بمساحة عملك مربوط** (راجع [كيفية ربط Google Drive](/support/how-to/connect-google-drive)).
- المؤشرات موجودة بالفعل في DonorDesk برموز مثل OUT-1.
- فترة التقرير موجودة.
- الجدول **مشارَك مع حساب Google المربوط**.
- في الجدول **صف ترويسة** فيه عمود **رمز المؤشر** وعمود **إنجاز الفترة**. أعمدة اختيارية: التراكمي والتعليقات ومصدر البيانات.

تحتاج إلى صلاحية إدخال بيانات المؤشرات (المسؤول أو مدير المشروع أو مسؤول المتابعة والتقييم).

## الخطوات

1. اذهب إلى **Projects ← المشروع ← Reports** وافتح فترة التقرير.
2. انقر **Enter data** (أو **Review data**) بجانب **Indicator values** لفتح صفحة **Report inputs**.
3. انقر **Import from Google Sheets**.
4. الصق رابط الجدول (`https://docs.google.com/spreadsheets/d/...`) واقرأه.
5. تُطبَّق القيم على الجدول ("Spreadsheet applied to the grid"). **راجع القيم** وصحّح أي شيء واضغط **Save all**.

لا يُخزَّن شيء إلى أن تضغط Save all.

## إذا فشل الاستيراد

- **"Could not read the spreadsheet"** – شارك الجدول مع حساب Google المربوط وتحقق من الرابط.
- **لا تظهر الصفوف** – تحقق من وجود صف الترويسة ومن أن رموز المؤشرات تطابق رموز DonorDesk تمامًا.

ويمكنك الاستيراد من Excel أيضًا: للمؤشرات استخدم **Import indicators from Excel** في **Plan ← Results framework**، ولقيم الفترات استخدم **Import Excel** في صفحة **Report inputs** للتقرير (علامة **Indicators**)، أو **Import / export** في Data Center. راجع [استيراد البيانات وتصديرها](/support/advanced-features/data-import-export).

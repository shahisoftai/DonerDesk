# الرسائل الشائعة وما يجب فعله

يشرح DonorDesk المشكلات بلغة بسيطة في الصفحة نفسها. يسرد هذا الدليل الرسائل الأكثر احتمالًا أن تراها.

## تسجيل الدخول والوصول

| الرسالة | ما يجب فعله |
|---|---|
| Invalid credentials | تحقق من البريد وكلمة المرور أو استخدم **Forgot your password?**. |
| Google Sign-In failed. Please try again… | أعد المحاولة أو استخدم البريد وكلمة المرور. |
| The sign-in link expired. | ابدأ تسجيل الدخول من جديد. |
| This reset link is invalid or has expired | اطلب رابط إعادة تعيين جديدًا (صلاحيته 60 دقيقة). |
| Invitation expired / invalid | اطلب من المسؤول دعوة جديدة. |
| Role … lacks permission … / You do not have permission… | اطلب من المسؤول الدور المناسب ([الأدوار](/support/getting-started/user-roles-and-permissions)). |

## حدود الخطة

| الرسالة | ما يجب فعله |
|---|---|
| You are over one or more plan limits. Reading, exporting, and deleting still work… | حرّر سعة أو رقِّ الخطة ([الخطط](/support/account-billing/plans-and-limits)). |

## عوائق إعداد المشروع

تظهر في صفحة **Settings → Setup** للمشروع مع رابط **Fix**.

| الرمز | المعنى |
|---|---|
| WORKSPACE_PENDING | ما زالت مجلدات Google Drive قيد الإنشاء. أعد المحاولة أو أصلح مساحة العمل. |
| REPORTING_PROFILE_MISSING | أنشئ ملف التقارير. |
| TEMPLATE_HAS_NO_REVIEWED_REQUIRED_SECTIONS | اعتمد قالب الجهة المانحة. |
| NO_REPORTABLE_INDICATORS | أضف مؤشرًا واحدًا على الأقل. |
| INDICATOR_CONFIGURATION_INCOMPLETE | أضف خط الأساس والمستهدف والوحدة والتكرار. |

## الصياغة بالذكاء الاصطناعي

راجع الجدول في [استكشاف مشكلات توليد التقارير بالذكاء الاصطناعي وإصلاحها](/support/troubleshooting/ai-report-generation) ("a basic version was used…").

## فحوص العبارات في التقارير

| السبب المعروض | المعنى |
|---|---|
| The number does not match the evidence | استخدم قيمة الدليل أو عدّل. |
| The evidence file changed after it was checked | وثّق الملف من جديد. |
| The evidence has not been verified yet | وثّق الدليل. |
| The evidence is confidential | أكّد جواز المشاركة أو أزل العبارة. |
| The figure is from a different period | تحقق من فترة التقرير. |
| The evidence only partly supports this statement | عدّل أو أبقِ مع ملاحظة. |
| It claims a cause and effect that needs a human check | راجعها بنفسك. |

## عوائق التصدير

راجع [استكشاف مشكلات التصدير وإصلاحها](/support/troubleshooting/export-issues).

## Data Center ومخططات التقارير

| الرسالة | ما يجب فعله |
|---|---|
| *n* of *m* plotted values are not verified yet | يرسم المخطط قيمًا مسودة. وثّقها في جدول الفترة لإزالة الملاحظة ([تحديث قيم المؤشرات](/support/how-to/update-indicator-values)). |
| Data has changed (on a chart) | تغيّرت البيانات بعد إضافة المخطط. اضغط **Update** على المخطط في علامة **Chart** للقسم. |
| Cannot be redrawn | أُحيل مؤشر المخطط إلى التقاعد أو أُزيلت قيمه. عدّل المخطط أو أزله. |
| This report is approved, so its content, charts included, is locked | يعيد معتمِد فتحه من القائمة **⋯** ([إعادة فتح تقرير](/support/how-to/reopen-an-approved-report))، أو تضيف المخطط إلى تقرير مسودة. |
| This report has no draft yet | افتح التقرير وولّده أولًا. |
| No reporting period of this project matches the period in this row | في ورقة بيانات مستوردة، لا تطابق تواريخ الفترة أو اسمها. استخدم ملف Excel المنزَّل نقطة انطلاق. |
| "…" is not a number | تحتوي خلية قيمة في الملف المستورد على نص. استخدم أرقامًا بسيطة (1,200 و45% مقبولان). |
| This value is verified, so it is left as it is | لا يستبدل الاستيراد القيم الموثَّقة أبدًا. اطلب من مراجع إعادة القيمة للتصحيح أولًا. |
| The file is missing: Indicator code… | فقد الملف المستورد صف الترويسة. ابدأ من ورقة البيانات المنزَّلة. |
| Say why the report is being reopened | تتطلب إعادة الفتح سببًا من بضع كلمات. ويُحفظ في سجل التدقيق. |
| Only an approved, exported or submitted report can be reopened | التقرير مسودة بالفعل. حرّره فحسب. |

## عمليات الرفع

| الرسالة | ما يجب فعله |
|---|---|
| Enter a valid Google Drive share link or file ID | الصق رابط مشاركة الملف أو معرّفه. |
| Failed to parse file (imports) | استخدم القالب المنزَّل وتحقق من نوع الملف (XLSX أو CSV أو TXT). |
| Could not read the spreadsheet | شارك جدول Google مع حساب Google المربوط. |

إذا عرضت صفحة معرّف **Reference**، فأدرجه عند التواصل مع [الدعم](/support/contact).
| Too many failed sign-in attempts. Try again in N minutes | يتوقف تسجيل الدخول بعد خمس كلمات مرور خاطئة | انتظر، أو استخدم Forgot password |
| The words in this file were not read | تعذّرت قراءة الملف (مسح ضوئي أو تالف أو غير مدعوم) | الصق النص، أو ارفع نسخة جديدة |
| This report's figures are locked | التقرير معتمد أو مرسل أو مغلق | أعد فتح التقرير لتصحيحها |

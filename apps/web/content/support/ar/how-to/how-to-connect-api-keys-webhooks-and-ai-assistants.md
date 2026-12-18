# ربط مفاتيح API وwebhooks ومساعدي الذكاء الاصطناعي

للمسؤولين. **Settings → API keys and webhooks.**

## مفاتيح API

1. تحت **Create a key** سمِّه ("What will use it"، مثل Power BI) واختر نطاقاته (**The list of projects** و**Indicator values, by period** و**Results by place**) ثم اختر **Create key**.
2. اختر أي المشاريع يستطيع رؤيتها (كلها، أو التي تحددها فقط) وهل تنتهي صلاحيته (30 أو 90 أو 365 يومًا أو أبدًا).
3. انسخ المفتاح عند عرضه (يبدأ بـ `dd_live_`). ولا يُعرض مرة أخرى. وانقر **Switch off** بجانب مفتاح لم تعد تستخدمه.

### قراءة البيانات بنص برمجي

أرسل المفتاح كرمز حامل (bearer). عناوين للقراءة فقط، كلها تحت `https://donordesk.online/api/v1`:

| العنوان | النطاق المطلوب | ما يعيده |
|---|---|---|
| `/projects` | The list of projects | المشاريع التي يستطيع المفتاح رؤيتها |
| `/projects/{id}/indicators` | Indicator values, by period | فترات التقارير وقيم المؤشرات |
| `/projects/{id}/place-results` | Results by place | النتائج حسب المكان (أضف `?format=geojson` أو `format=csv`) |
| `/places` | Results by place | قائمة أماكنك |

مثال: `curl -H "Authorization: Bearer dd_live_…" https://donordesk.online/api/v1/projects`. ويتلقى المفتاح المستخدم لشيء لا تسمح به نطاقاته *403 This key may not do that*. وكل مفتاح محدود بنحو 120 طلبًا في الدقيقة؛ وفوق ذلك تتلقى *429* مع ترويسة *Retry-After*.

لا يقرأ المفتاح إلا ما تسمح به نطاقاته ومشاريعه. ولا يستطيع تغيير أي شيء ولا يحصل على المالية أبدًا.

## Webhooks

تحت **Webhooks** اختر **Add webhook** وأعطِ عنوان https يستطيع النظام الآخر الاستقبال عليه، واختر الأحداث. يرسل DonorDesk معرّفًا وحالة، ولا يرسل نص تقرير أبدًا. كل طلب موقَّع؛ فتحقق من ترويسة `x-donordesk-signature` مقابل سر التوقيع المعروض مرة واحدة. ويُوقَف العنوان الذي يستمر في الفشل، ويُعرض السبب.

## مساعدو الذكاء الاصطناعي (MCP)

أعطِ المساعد هذا العنوان: `https://donordesk.online/api/v1/mcp`، وأحد مفاتيحك كرمز حامل. يستطيع سرد المشاريع وقراءة قيم المؤشرات وقراءة النتائج حسب المكان. ولا يستطيع رؤية المالية، ولا يقرأ إلا ما يسمح به المفتاح.

# Google Sheets سے اشاریہ جاتی ڈیٹا امپورٹ کیسے کریں

اگر آپ اشاریہ جاتی ڈیٹا Google Sheets میں رکھتے ہیں تو اسے دوبارہ ٹائپ کرنے کی بجائے رپورٹنگ مدت میں امپورٹ کر سکتے ہیں۔

## شروع کرنے سے پہلے

- آپ کے ورک اسپیس کا **Google اکاؤنٹ جڑا ہو** ([Google Drive کیسے جوڑیں](/support/how-to/connect-google-drive) دیکھیں)۔
- اشاریے DonorDesk میں پہلے سے موجود ہوں، OUT-1 جیسے کوڈز کے ساتھ۔
- رپورٹنگ مدت موجود ہو۔
- شیٹ **جڑے ہوئے Google اکاؤنٹ کے ساتھ شیئر** ہو۔
- شیٹ میں **ہیڈر قطار** ہو جس میں **اشاریہ کوڈ** کالم اور **period achievement** کالم ہو۔ اختیاری کالم: cumulative، comments، data source۔

آپ کو اشاریہ جاتی ڈیٹا درج کرنے کی اجازت چاہیے (Admin، Project Manager یا M&E Officer)۔

## مراحل

1. **Projects → پروجیکٹ → Reports** پر جائیں اور رپورٹنگ مدت کھولیں۔
2. **Report inputs** صفحہ کھولنے کے لیے **Indicator values** کے ساتھ **Enter data** (یا **Review data**) پر کلک کریں۔
3. **Import from Google Sheets** پر کلک کریں۔
4. شیٹ کا URL (`https://docs.google.com/spreadsheets/d/...`) پیسٹ کریں اور اسے پڑھیں۔
5. قدریں گرڈ پر لگ جاتی ہیں ("Spreadsheet applied to the grid")۔ **قدروں کا جائزہ لیں**، جو درست کرنا ہو کریں، اور **Save all** دبائیں۔

جب تک آپ Save all نہ دبائیں کچھ محفوظ نہیں ہوتا۔

## اگر امپورٹ ناکام ہو

- **"Could not read the spreadsheet"** – شیٹ کو جڑے ہوئے Google اکاؤنٹ کے ساتھ شیئر کریں اور URL جانچیں۔
- **قطاریں ظاہر نہیں ہوتیں** – دیکھیں کہ ہیڈر قطار موجود ہے اور اشاریہ کوڈ DonorDesk کے کوڈز سے بالکل ملتے ہیں۔

آپ Excel سے بھی امپورٹ کر سکتے ہیں: اشاریوں کے لیے **Plan → Results framework** پر **Import indicators from Excel** استعمال کریں، اور مدت کی قدروں کے لیے رپورٹ کے **Report inputs** صفحے (**Indicators** ٹیب) پر **Import Excel**، یا Data Center کا **Import / export**۔ [ڈیٹا امپورٹ اور ایکسپورٹ](/support/advanced-features/data-import-export) دیکھیں۔

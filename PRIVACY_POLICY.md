# Privacy Policy - Scripts
**Last Updated:** December 4, 2026

---

### 1. Executive Summary & Overview
**Scripts** is an open-source collection of lightweight browser userscripts and utility scripts designed to enhance web experiences with clean UI integrations, smooth animations, and practical features.

> **Core Privacy Commitment:** All scripts in this repository operate **client-side directly within your browser or local environment**. We do not collect, store, transmit, share, profile, or sell any personal data, browsing history, account details, credentials, cookies, or device identifiers to external servers, advertising networks, or third parties.

---

### 2. Information Processed On-Device & How It Works
To provide their intended functionality, individual scripts in this repository process only the minimal, non-identifying data strictly needed on-device:

- **Public Page Identifiers:** Where a script requires data for a specific page (for example, *YouTube Dislike Return* extracting a public YouTube video ID like `dQw4w9WgXcQ`), it only reads the public identifier needed to fetch public metrics.
- **Interactive Events:** When a script supports user-triggered actions (such as voting interactions), requests are sent anonymously only to the script's explicitly declared public API.
- **No Private Account Data Access:** Scripts in this repository **never** read, intercept, log, or transmit your account credentials, email, private playlists, subscriptions, messages, or browsing/watch history.

---

### 3. Userscript Grants & Permissions
Each userscript in **Scripts** requests only the minimum required grants for its specific purpose, which are transparently declared in its metadata header:

- **`GM_xmlhttpRequest` & `@connect` (when applicable):**
  - *Purpose:* Allows a script to communicate strictly with its explicitly listed public APIs (e.g., `returnyoutubedislikeapi.com` for *YouTube Dislike Return*).
  - *Scope:* Exclusively restricted to the domains declared in `@connect`.
- **`GM_addStyle` (when applicable):**
  - *Purpose:* Injects required CSS styling into the target web page to render UI components, animations, and tooltips cleanly.
- **Domain Match (`@match`):**
  - *Purpose:* Restricts each script's execution strictly to its intended target domains. Scripts do not run on, monitor, or access unrelated websites.

---

### 4. Third-Party API Disclosure
Some scripts may interact with open, community-driven public APIs to fetch public data:
- **Example — Return YouTube Dislike API (`returnyoutubedislikeapi.com`):** Used by *YouTube Dislike Return* to fetch estimated dislike metrics and ratio statistics. For more information, visit the official [Return YouTube Dislike API documentation](https://returnyoutubedislikeapi.com/).
- Any third-party API used by a script is clearly documented in that script's metadata header and folder.

---

### 5. Data Retention & Lifecycle
- **Transient Memory Handling:** Runtime states, counters, and UI animations are stored purely in temporary memory while active and are discarded when the tab is closed or refreshed.
- **Zero Persistent Tracking:** No tracking cookies, hidden persistent identifiers, or digital fingerprints are created or maintained.

---

### 6. Children's Privacy
The **Scripts** repository and its scripts are not directed toward collecting personal information from anyone. Because our scripts operate locally and collect zero personal data, we do not knowingly collect or solicit information from children.

---

### 7. Data Sharing, Analytics & Advertising
- **No Data Sharing or Monetization:** No personal data or browsing details ever leave your device.
- **No Third-Party Analytics / Telemetry:** Scripts in this repository contain zero tracking SDKs, analytics scripts (such as Google Analytics), or telemetry beacons.
- **No Advertisements:** All scripts are 100% free and open-source, containing no promotional banners, sponsored injections, or third-party ads.

---

### 8. Changes to This Privacy Policy
We may update this Privacy Policy from time to time to reflect new scripts, updates, or API integrations in the repository. Any updates will be posted directly in this file with a revised "Last Updated" date.

---

### 9. Contact & Support
If you have any questions, feedback, or concerns regarding this Privacy Policy, please reach out via:
- **Email:** [hamzabellouchcontact@gmail.com](mailto:hamzabellouchcontact@gmail.com)
- **GitHub Issues:** [hamzabellouch/scripts/issues](https://github.com/hamzabellouch/scripts/issues)

<br/>

================================================================================

<br/>

# سياسة الخصوصية - Scripts
**آخر تحديث:** ٤ ديسمبر ٢٠٢٦

---

### ١. الملخص التنفيذي والنظرة العامة
**Scripts** هو مستودع مفتوح المصدر يضم مجموعة من سكربتات المستخدم (Userscripts) والأدوات البرمجية خفيفة الوزن المصممة لتحسين تجربة الويب بواجهات نظيفة وميزات عملية دون تعقيد.

> **الالتزام الأساسي بالخصوصية:** تعمل جميع السكربتات في هذا المستودع **محلياً وبشكل مباشر داخل متصفحك أو بيئتك المحلية**. نحن لا نجمع، ولا نخزن، ولا ننقل، ولا نشارك، ولا نبيع أي بيانات شخصية، أو سجل التصفح، أو بيانات الحسابات، أو كلمات المرور، أو ملفات تعريف الارتباط، أو معرّفات الأجهزة لأي خوادم خارجية أو شبكات إعلانية أو أطراف ثالثة.

---

### ٢. المعلومات التي تتم معالجتها وكيفية العمل
لتقديم وظائفها، تعالج السكربتات الموجودة في هذا المستودع الحد الأدنى فقط من البيانات غير المحددة للهوية واللازمة للتشغيل:

- **معرّفات الصفحات العامة:** عندما يحتاج سكربت معين إلى بيانات تخص صفحة عامة (مثل استخراج معرّف فيديو يوتيوب العام مثل `dQw4w9WgXcQ` في سكربت *YouTube Dislike Return*)، فإنه يقرأ المعرّف العام فقط لجلب الإحصائيات العامة.
- **أحداث التفاعل:** عند تنفيذ إجراءات تفاعلية من المستخدم (مثل التصويت)، تُرسل الطلبات بشكل مجهول الهوية فقط إلى الواجهة البرمجية العامة المصرّح بها في السكربت.
- **عدم الوصول لبيانات الحساب الشخصي:** لا تصل السكربتات إطلاقاً إلى بيانات تسجيل الدخول، أو البريد الإلكتروني، أو القوائم الخاصة، أو الرسائل، أو سجل التصفح والمشاهدة الخاص بك.

---

### ٣. الصلاحيات والأذونات المستخدمة
يطلب كل سكربت في مستودع **Scripts** الحد الأدنى الضروري من الصلاحيات عبر مدير السكربتات (Tampermonkey / Violentmonkey)، وتُذكر هذه الصلاحيات بشفافية في ترويسة كل سكربت:

- **`GM_xmlhttpRequest` و `@connect` (عند الحاجة):**
  - *الغرض:* يسمح للسكربت بالتواصل حصرياً مع واجهات API العامة المحددة مسبقاً (مثل `returnyoutubedislikeapi.com` في سكربت *YouTube Dislike Return*).
  - *النطاق:* مقصور حصرياً على النطاقات المصرّح بها في `@connect`.
- **`GM_addStyle` (عند الحاجة):**
  - *الغرض:* حقن أنماط وتنسيقات CSS المخصصة لعرض العناصر والرسوم المتحركة بشكل متناسق مع واجهة الموقع.
- **نطاق التشغيل (`@match`):**
  - *الغرض:* يقيد تشغيل كل سكربت حصرياً داخل النطاقات المخصصة له، ولا يعمل أو يصل إلى أي مواقع أخرى غير ذات صلة.

---

### ٤. واجهات برمجة التطبيقات التابعة لجهات خارجية (Third-Party APIs)
قد تتصل بعض السكربتات بواجهات برمجة تطبيقات عامة ومفتوحة لجلب بيانات عامة:
- **مثال — واجهة Return YouTube Dislike API (`returnyoutubedislikeapi.com`):** تُستخدم في سكربت *YouTube Dislike Return* لجلب أعداد عدم الإعجاب التقديرية ونسب التفاعل. لمزيد من المعلومات، يرجى مراجعة [توثيق Return YouTube Dislike API الرسمي](https://returnyoutubedislikeapi.com/).
- يتم توثيق أي واجهة خارجية يستخدمها أي سكربت بوضوح داخل ترويسة السكربت ومجلده الخاص.

---

### ٥. الاحتفاظ بالبيانات ودورة حياتها
- **معالجة مؤقتة في الذاكرة:** تظل حالات التشغيل والعدادات والرسوم المتحركة في الذاكرة المؤقتة للمتصفح فقط طالما أن علامة التبويب نشطة، وتُمسح فور إغلاق التبويب أو تحديث الصفحة.
- **عدم التتبع الدائم:** لا يتم إنشاء أو حفظ أي ملفات تعريف ارتباط (Cookies) للتتبع أو بصمات رقمية للمستخدم.

---

### ٦. خصوصية الأطفال
مستودع **Scripts** وما يحتويه من سكربتات غير موجه لجمع أي بيانات شخصية من أي مستخدم. ونظراً لأن السكربتات تعمل محلياً ولا تجمع أي بيانات شخصية، فإننا لا نطلب أو نجمع عن علم أي معلومات من الأطفال.

---

### ٧. مشاركة البيانات والتحليلات والإعلانات
- **عدم مشاركة البيانات أو بيعها:** لا تغادر أي بيانات شخصية أو معلومات تصفح جهازك.
- **عدم وجود تحليلات أو تتبع:** لا تدمج السكربتات أي أدوات لتتبع النشاط، أو تحليلات سلوكية (مثل Google Analytics)، أو أدوات قياس عن بُعد (Telemetry).
- **خالٍ من الإعلانات:** جميع السكربتات مجانية ومفتوحة المصدر بنسبة ١٠٠٪ ولا تحتوي على أي إعلانات ترويجية أو نوافذ منبثقة.

---

### ٨. التغييرات على سياسة الخصوصية
قد نقوم بتحديث سياسة الخصوصية هذه من وقت لآخر لتعكس إضافة سكربتات جديدة أو تحديثات في المستودع. سيتم نشر أي تغيير داخل هذا المستند مع تحديث تاريخ "آخر تحديث".

---

### ٩. التواصل والدعم
إذا كانت لديك أي أسئلة أو ملاحظات بخصوص سياسة الخصوصية، يمكنك التواصل عبر:
- **البريد الإلكتروني:** [hamzabellouchcontact@gmail.com](mailto:hamzabellouchcontact@gmail.com)
- **GitHub Issues:** [hamzabellouch/scripts/issues](https://github.com/hamzabellouch/scripts/issues)

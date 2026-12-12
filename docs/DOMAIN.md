# النطاق والنشر

في 11 ديسمبر 2026 أعاد nar.best عناوين GitHub Pages الأربعة أدناه، ونجح اتصال HTTPS مع تحقق curl الافتراضي. أعاد رابط https://8pog.github.io/nar-portfolio/ التوجيه إليه. أعاد nard.best نتيجة NXDOMAIN من المحلل المتاح. لا تثبت هذه النتيجة ملكية النطاق أو توفره للتسجيل. تأكدنا في GitHub Pages أن النشر من جذر main وأن الدومين المسجّل nar.best. استجاب HTTP بالتحويل 301 إلى HTTPS. لم نغيّر إعدادات الحساب.

تعتمد CNAME والروابط الأساسية وخريطة الموقع وصور المشاركة حالياً على nar.best. لم تتغير سجلات DNS. المكتبة على [نطاقها المستقل](https://8pog.github.io/github-bookmark-library/) بلا تعديل.

## الانتقال إلى nard.best بعد إثبات السيطرة عليه واعتماد وقت الانتقال

1. جهّز النطاق عند المزوّد. في حساب GitHub انتقل إلى Settings ثم Pages ثم Add a domain. انسخ سجل TXT الذي يعرضه GitHub بالاسم والقيمة المحددين، ثم تحقّق منه واحتفظ به.
2. راجع تأثير استبدال النطاق الحالي، خاصة استمرارية روابط nar.best. في مستودع nar-portfolio فقط اختر Settings ثم Pages ثم Custom domain وأدخل nard.best واحفظ. نسّق هذا مع نسخة النشر، فقد يُنشئ GitHub تعديلاً على CNAME عند النشر من فرع.
3. لدى مزوّد DNS استخدم أربعة سجلات A للمضيف @، قيمة واحدة لكل سطر.

```text
185.199.108.153
185.199.109.153
185.199.110.153
185.199.111.153
```

لربط www أضف CNAME للمضيف www نحو 8pog.github.io دون مسار أو بروتوكول. تجنب السجلات المتعارضة أو البدل الشامل. يكفي IPv4 هنا. إذا قررت استخدام IPv6 فراجع سجلات AAAA الرسمية أيضاً.

4. اجعل CNAME يحتوي سطراً واحداً nard.best ثم نفّذ npm run build وأعد نشر الملفات المولّدة. انتظر اكتمال تحقق DNS وإصدار الشهادة ثم فعّل Enforce HTTPS. اختبر الجذر وwww والتحويل من HTTP وعمق الروابط وملفات المشاركة والمكتبة المستقلة. لا تفترض أن النطاق السابق سيعيد التوجيه تلقائياً.

[إدارة النطاق في GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) · [التحقق من الملكية](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)


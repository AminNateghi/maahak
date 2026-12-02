## English

A fully offline application for tracking your menstrual cycle, including period end dates, symptoms and their severity, daily moods, and cycle length trends. It features reminders for changing sanitary pads or tampons, medication reminders, a history of your weight and blood pressure, and calculations for ovulation days and PMS. Available in Persian for the Android operating system.

![Expo](https://img.shields.io/badge/Expo-0B132B?style=flat&logo=expo&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-3A687D?style=flat&logo=sqlite&logoColor=white)
![DrizzleORM](https://img.shields.io/badge/-DrizzleORM-194506?logo=drizzle)&nbsp;
![ReactQuery](https://img.shields.io/badge/-ReactQuery-F47321?logo=reactquery&logoColor=white)&nbsp;
![Zod](https://img.shields.io/badge/Zod-3178C6?style=flat&logo=zod&logoColor=white)

# ماهک

اپلیکیشن کاملا آفلاین ثبت چرخه قاعدگی، تاریخ پایان پریود، علائم و شدت آن‌ها، حس‌وحال روزانه، روند طول سیکل، یادآوری تعویض نوار یا تامپون، یادآوری داروها، تاریخچه وزن و فشار خون، و محاسبه روز‌های تخمک‌گذاری و PMS. کاملا فارسی و برای سیستم عامل اندروید.

![maahak banner](./assets/maahak-banner-fa.png)

## حریم خصوصی

اطلاعات و داده‌های جمع آوری شده در برنامه شامل تمامی، چرخه‌های قاعدگی، علائم، وزن، فشار خون، یادداشت‌ها و یادآورها بر روی دستگاه موبایل ذخیره می‌شوند. برنامه ماهک هیچ حساب کاربری یا سرویس اینترنتی ندارد. این برنامه هیچ رمزگذاری جداگانه بر روی پایگاه داده یا قفل داخل برنامه ندارد به همین دلیل نحوه نگهداری از داده‌های وارد شده به عهده خود کاربر می‌باشد.

محاسبه تاریخ‌های قاعدگی، PMS و تخمک‌گذاری تخمینی‌اند؛ مخصوصاً برای چرخه‌های نامنظم ممکن است دقیق نباشند. این برنامه روش پیشگیری از بارداری یا ابزار تشخیص بارداری نیست.

## نکته برای نوتیفیکیشن

برای نمایش نوتیفکیشن‌های یادآوری‌های بخش دارو، شروع پریود و پی‌ام‌اس، و تعویض محصولات بهداشتی، برنامه نیاز به دسترسی نوتیفیکیشن اندروید دارد. یادآوری تعویض فقط در پریود فعال ادامه پیدا می‌کند و با ثبت پایان پریود متوقف می‌شود.

## توسعه برنامه

برای توسعه برنامه به این موارد نیاز است:

```sh
node.js v22 above
pnpm (nodejs package manager)
```

این پروژه از Expo SDK 58 استفاده می‌کند و حداقل نسخه مربوط به React Native نسخه 0.88.1 است.

برای نصب پکیج‌ها و اجرای برنامه در محیط توسعه:

```sh
pnpm install
pnpm start
```

برای اجرای برنامه روی شبیه‌ساز یا گوشی اندروید:

```sh
pnpm android
```

## اطلاعات کلی پروژه

- الگوهای دیتابیس: `src/db/schema.ts`
- ریپازیتوری‌ها: `src/db/repository.ts`
- متن‌های فارسی برنامه: `src/i18n/fa.json`
- انتخاب تاریخ‌ها با تقویم شمسی انجام می‌شود.
- برای تولید مایگریشن‌ها: `pnpm db:generate`
- بررسی TypeScript: `pnpm typecheck`
- تست‌های برنامه: `pnpm test`

# دانلود

<a href='https://github.com/AminNateghi/maahak/releases/latest'><img height=70 alt='Get it on GitHub' src='./assets/github.png'/></a>
<a href='https://cafebazaar.ir/app/xyz.nateghi.maahak'><img height=70 alt='Get it on CafeBazaar' src='./assets/cafebazaar.png'/></a>
<a href='https://myket.ir/app/xyz.nateghi.maahak'><img height=70 alt='Get it on Myket' src='./assets/myket.png'/></a>

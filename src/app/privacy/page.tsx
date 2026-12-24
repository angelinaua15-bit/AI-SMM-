import Link from "next/link";
import { Details, LegalPage } from "@/components/legal/legal-page";
import { LEGAL } from "@/lib/legal";
import { APP_NAME } from "@/lib/utils";

export const metadata = { title: "Політика конфіденційності · Privacy Policy" };

export default function Page() {
  return (
    <LegalPage title="Політика конфіденційності" en="Privacy Policy">
      <h2>Хто ми</h2>
      <p>
        {APP_NAME} — веб-сервіс, який допомагає бізнесу створювати контент для соцмереж за допомогою штучного інтелекту.
        Контролер даних — {LEGAL.nameUa} ({LEGAL.nameEn}), адреса: {LEGAL.address}, email: {LEGAL.email}.
      </p>

      <h2>Які дані ми збираємо</h2>
      <ul>
        <li>Дані акаунта: email, ім&apos;я, а при вході через Google чи Apple — ім&apos;я та email з цього акаунта (Apple може передати прихований email).</li>
        <li>Дані про бізнес, які ви вводите: назва, ніша, опис, аудиторія, цілі, посилання на соцмережі.</li>
        <li>Матеріали, які ви завантажуєте: фото й тексти.</li>
        <li>Повідомлення в чаті та створений контент: тексти, контент-плани, зображення, відео, записи календаря.</li>
        <li>
          Якщо ви підключаєте Instagram або Facebook: ідентифікатори ваших бізнес-акаунтів і сторінок, токен доступу та дані,
          потрібні для публікації і статистики, — лише в межах дозволів, які ви надали.
        </li>
        <li>Технічні дані: cookies для входу в акаунт, налаштування теми в браузері.</li>
      </ul>

      <h2>Навіщо ми їх використовуємо</h2>
      <ul>
        <li>Щоб надавати сервіс: генерувати стратегію, пости, фото, відео та контент-плани для вашого бізнесу.</li>
        <li>Щоб публікувати контент у ваші акаунти соцмереж — тільки за вашою командою.</li>
        <li>Щоб підтримувати роботу, безпеку і ліміти сервісу та відповідати на ваші звернення.</li>
      </ul>
      <p>Ми не продаємо ваші дані і не використовуємо дані з Instagram чи Facebook для реклами або профілювання.</p>

      <h2>Кому передаються дані</h2>
      <p>Лише постачальникам, без яких сервіс не працює:</p>
      <ul>
        <li>Supabase — база даних, авторизація і сховище файлів (сервери в ЄС);</li>
        <li>Vercel — хостинг сайту;</li>
        <li>OpenAI — генерація текстів і зображень, аналіз фото;</li>
        <li>Kling AI — генерація відео;</li>
        <li>Google і Apple — вхід через їхні акаунти; Meta — публікація в Instagram і Facebook, якщо ви їх підключили.</li>
      </ul>

      <h2>Зберігання і безпека</h2>
      <p>
        Дані зберігаються, поки у вас є акаунт. Доступ до даних кожного бізнесу має лише власник акаунта (політики безпеки
        на рівні бази даних), ключі сервісів зберігаються тільки на сервері, передача даних — через HTTPS.
      </p>

      <h2>Ваші права</h2>
      <p>
        Ви можете переглянути, змінити або видалити свої дані, а також відкликати доступ до соцмереж будь-коли. Як видалити
        дані — на сторінці <Link href="/data-deletion">Видалення даних</Link>. Запити надсилайте на{" "}
        <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>.
      </p>

      <hr />

      <h2>Privacy Policy (English)</h2>
      <p>
        {APP_NAME} is a web service that helps businesses create social media content with AI. The data controller is{" "}
        {LEGAL.nameEn} ({LEGAL.entity}), {LEGAL.address}, {LEGAL.email}, {LEGAL.phone}.
      </p>
      <h3>Data we collect</h3>
      <ul>
        <li>Account data: email and name; with Google or Apple sign-in, the name and email of that account (Apple may share a private relay email).</li>
        <li>Business information you enter: name, niche, description, audience, goals and social media links.</li>
        <li>Materials you upload (photos and texts), chat messages and generated content (texts, plans, images, videos, calendar items).</li>
        <li>
          If you connect Instagram or Facebook: your business account and Page IDs, an access token and the data needed to
          publish content and show insights, limited to the permissions you grant.
        </li>
        <li>Technical data: sign-in cookies and the theme preference stored in your browser.</li>
      </ul>
      <h3>How we use it</h3>
      <p>
        To provide the service (generate strategy, posts, images, videos and content plans for your business), to publish
        content to your connected accounts only when you ask us to, and to keep the service secure and answer your
        requests. We do not sell your data and do not use Instagram or Facebook data for advertising or profiling.
      </p>
      <h3>Processors</h3>
      <p>
        Supabase (database, authentication and file storage, EU region), Vercel (hosting), OpenAI (text and image
        generation, image analysis), Kling AI (video generation), Google and Apple (sign-in) and Meta (publishing to Instagram and
        Facebook, if connected).
      </p>
      <h3>Retention, security and your rights</h3>
      <p>
        We keep your data while your account exists. Each business&apos;s data is accessible only to its account owner
        (row-level security), service keys stay on the server and all traffic uses HTTPS. You can access, correct or delete
        your data and revoke social media access at any time — see <Link href="/data-deletion">Data Deletion</Link> or write
        to <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>.
      </p>

      <h2>Контакти / Contact</h2>
      <Details />
    </LegalPage>
  );
}

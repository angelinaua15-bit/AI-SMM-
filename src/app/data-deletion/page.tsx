import Link from "next/link";
import { Details, LegalPage } from "@/components/legal/legal-page";
import { LEGAL } from "@/lib/legal";
import { APP_NAME } from "@/lib/utils";

export const metadata = { title: "Видалення даних · Data Deletion" };

export default function Page() {
  return (
    <LegalPage title="Видалення даних" en="User Data Deletion">
      <h2>Як видалити свої дані</h2>
      <h3>Спосіб 1 — у застосунку</h3>
      <ul>
        <li>
          Увійдіть у <Link href="/login">{APP_NAME}</Link> і відкрийте <b>Профіль бізнесу</b>.
        </li>
        <li>Унизу сторінки натисніть <b>«Видалити акаунт»</b> і підтвердьте.</li>
        <li>
          Акаунт, усі бізнеси, чати, матеріали, створені фото й відео, записи календаря та підключення соцмереж видаляються
          одразу і безповоротно.
        </li>
      </ul>
      <h3>Спосіб 2 — запитом</h3>
      <p>
        Напишіть на <a href={`mailto:${LEGAL.email}?subject=Data%20deletion%20request`}>{LEGAL.email}</a> з email, на який
        зареєстровано акаунт, і темою «Видалення даних». Ми видалимо всі дані протягом 30 днів і підтвердимо це листом.
      </p>
      <h3>Доступ Instagram і Facebook</h3>
      <p>
        Щоб відкликати доступ сервісу до ваших акаунтів Meta, відкрийте у Facebook: Налаштування → Безпека → Бізнес-інтеграції
        (Business Integrations), знайдіть {APP_NAME} і натисніть «Видалити». Після цього ми не маємо доступу до ваших акаунтів,
        а збережені токени видаляються.
      </p>

      <hr />

      <h2>Data Deletion Instructions (English)</h2>
      <h3>Option 1 — in the app</h3>
      <ul>
        <li>
          Sign in to <Link href="/login">{APP_NAME}</Link> and open <b>Business profile</b> (Профіль бізнесу).
        </li>
        <li>At the bottom of the page click <b>Delete account</b> (Видалити акаунт) and confirm.</li>
        <li>
          Your account, businesses, chats, materials, generated images and videos, calendar items and social media
          connections are deleted immediately and permanently.
        </li>
      </ul>
      <h3>Option 2 — by request</h3>
      <p>
        Email <a href={`mailto:${LEGAL.email}?subject=Data%20deletion%20request`}>{LEGAL.email}</a> from the address of your
        account with the subject &quot;Data deletion request&quot;. We delete all your data within 30 days and confirm by email.
      </p>
      <h3>Removing Instagram and Facebook access</h3>
      <p>
        On Facebook go to Settings → Security → Business Integrations, find {APP_NAME} and click Remove. We then lose access to
        your accounts and stored access tokens are deleted.
      </p>

      <h2>Контакти / Contact</h2>
      <Details />
    </LegalPage>
  );
}

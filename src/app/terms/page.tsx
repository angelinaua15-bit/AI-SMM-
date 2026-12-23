import { Details, LegalPage } from "@/components/legal/legal-page";
import { APP_NAME } from "@/lib/utils";

export const metadata = { title: "Умови користування · Terms of Service" };

export default function Page() {
  return (
    <LegalPage title="Умови користування" en="Terms of Service">
      <h2>1. Сервіс</h2>
      <p>
        {APP_NAME} допомагає створювати контент для соцмереж за допомогою штучного інтелекту: стратегії, контент-плани,
        тексти, зображення і відео. Користуючись сервісом, ви погоджуєтеся з цими умовами.
      </p>
      <h2>2. Акаунт</h2>
      <p>
        Ви відповідаєте за правдивість даних, збереження пароля і дії у своєму акаунті. Один акаунт може вести кілька
        бізнесів.
      </p>
      <h2>3. Ваш контент</h2>
      <p>
        Матеріали, які ви завантажуєте, і контент, створений для вас, належать вам. Ви гарантуєте, що маєте права на
        завантажені фото й тексти. Перед публікацією перевіряйте створений AI контент: він може містити неточності.
      </p>
      <h2>4. Заборонено</h2>
      <ul>
        <li>створювати незаконний, оманливий, образливий контент або контент, що порушує чужі права;</li>
        <li>видавати себе за інших людей чи компанії;</li>
        <li>порушувати правила Instagram, Facebook та інших платформ;</li>
        <li>намагатися обійти ліміти чи порушити роботу сервісу.</li>
      </ul>
      <h2>5. Соцмережі</h2>
      <p>
        Підключаючи Instagram чи Facebook, ви дозволяєте сервісу публікувати контент від вашого імені лише за вашою
        командою. Доступ можна відкликати будь-коли в налаштуваннях Meta або написавши нам.
      </p>
      <h2>6. Відповідальність</h2>
      <p>
        Сервіс надається «як є». Ми робимо все, щоб він працював стабільно, але не гарантуємо конкретних результатів
        просування.
      </p>
      <h2>7. Зміни</h2>
      <p>Ми можемо оновлювати ці умови; дата оновлення вказана вгорі сторінки.</p>

      <hr />

      <h2>Terms of Service (English)</h2>
      <p>
        {APP_NAME} helps you create social media content with AI. By using it you agree to these terms. You are responsible
        for your account and for the accuracy of the information you provide. Content you upload and content generated for
        you belongs to you; you confirm you have the rights to the materials you upload and you review AI-generated content
        before publishing. You may not use the service for illegal, misleading or infringing content, to impersonate others,
        to violate the rules of Instagram, Facebook or other platforms, or to abuse service limits. When you connect
        Instagram or Facebook, the service publishes on your behalf only when you ask it to; you can revoke access at any
        time. The service is provided &quot;as is&quot;. We may update these terms; the date of the latest update is shown above.
      </p>

      <h2>Контакти / Contact</h2>
      <Details />
    </LegalPage>
  );
}

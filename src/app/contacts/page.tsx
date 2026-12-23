import { Details, LegalPage } from "@/components/legal/legal-page";
import { APP_NAME } from "@/lib/utils";

export const metadata = { title: "Контакти й реквізити" };

export default function Page() {
  return (
    <LegalPage title="Контакти й реквізити" en="Contacts and business details">
      <p>
        Сервіс {APP_NAME} надає фізична особа-підприємець, зазначена нижче. З питаннями щодо сервісу, оплати, даних чи
        співпраці пишіть або телефонуйте — відповідаємо протягом 1–2 робочих днів.
      </p>
      <p>
        {APP_NAME} is provided by the private entrepreneur listed below. For any questions about the service, billing,
        your data or partnerships, contact us by email or phone.
      </p>
      <div className="mt-8">
        <Details />
      </div>
    </LegalPage>
  );
}

import LegalPage from "@/components/LegalPage"

export default function DataDeletionPage() {
  return (
    <LegalPage title="Data Deletion Request">
      <p>
        For local data in our iPhone apps, delete the app from your device or
        remove entries inside the app.
      </p>
      <p>
        KefCull stores its photo catalog, previews, analysis, ratings, and review
        decisions on your Windows computer. Rejecting a photo does not delete
        its original file. Contact KefCull support for help removing local
        catalog data, and keep your original photos separate from catalog data.
      </p>
      <p>
        If you need help with a data deletion question, email{" "}
        <a href="mailto:support@kefcore.com">support@kefcore.com</a> with the app name and request details.
      </p>
    </LegalPage>
  )
}

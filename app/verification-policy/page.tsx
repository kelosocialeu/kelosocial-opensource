export const metadata = { title: "Vérification et certifications | Social Network" };

export default function VerificationPolicyPage() {
  return (
    <main className="min-h-screen bg-kelo-background px-4 py-10 text-kelo-text sm:px-6">
      <article className="mx-auto max-w-4xl rounded-3xl border border-kelo-border bg-white p-6 shadow-kelo sm:p-10">
        <h1 className="mb-4 text-3xl font-black">Vérification et certifications</h1>
        <p className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          Modèle à adapter par l’exploitant de cette instance avant toute mise en service.
        </p>
        <section className="space-y-4 text-sm leading-7 text-kelo-muted">
          <h2 className="text-xl font-bold text-kelo-text">1. Fonctionnalités incluses</h2>
          <p>Cette édition open source ne fournit aucun service de vérification d’identité, aucun contrôle humain d’identité et aucune connexion à Kelo ID. Elle ne crée ni ne délivre automatiquement de badge de vérification.</p>
          <h2 className="text-xl font-bold text-kelo-text">2. Certifications publiques facultatives</h2>
          <p>Le code peut afficher des enregistrements de certification publics provenant d’un dépôt AT Protocol configuré par l’exploitant. Ce flux est désactivé tant que ses paramètres ne sont pas renseignés. L’affichage d’un enregistrement public ne constitue pas, à lui seul, une vérification d’identité réalisée par cette application.</p>
          <h2 className="text-xl font-bold text-kelo-text">3. Services externes</h2>
          <p>Si l’exploitant ajoute un fournisseur de vérification ou un mécanisme de certification, il doit décrire son fonctionnement, les critères utilisés, les données traitées, les destinataires, les durées de conservation, les voies de contestation et les responsabilités dans des documents adaptés à son service.</p>
          <h2 className="text-xl font-bold text-kelo-text">4. Contact</h2>
          <p>Responsable : [nom ou raison sociale de l’exploitant].<br />Adresse : [à compléter].<br />E-mail : [adresse e-mail de contact].</p>
        </section>
      </article>
    </main>
  );
}
